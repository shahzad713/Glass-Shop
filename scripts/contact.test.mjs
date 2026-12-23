import assert from 'node:assert/strict';
import test from 'node:test';

// Run with Node 24+: node --test scripts/contact.test.mjs.
// Every fetch is intercepted. These tests cannot send email or use the network.
const originalFetch = globalThis.fetch;
const originalConsoleError = console.error;
const envNames = ['RESEND_API_KEY', 'CONTACT_TO_EMAIL', 'CONTACT_FROM_EMAIL'];
const originalEnv = Object.fromEntries(envNames.map((name) => [name, process.env[name]]));
const sent = [];
let fetchResponse = () => new Response(JSON.stringify({ id: 'offline-test-message' }), {
  status: 200,
  headers: { 'content-type': 'application/json' },
});
let nextIp = 1;

process.env.RESEND_API_KEY = 're_offline_test_placeholder';
process.env.CONTACT_TO_EMAIL = 'recipient@example.invalid';
process.env.CONTACT_FROM_EMAIL = 'sender@example.invalid';
globalThis.fetch = async (input, init) => {
  assert.equal(String(input), 'https://api.resend.com/emails');
  assert.equal(init.method, 'POST');
  sent.push(JSON.parse(init.body));
  return fetchResponse();
};
console.error = () => {};

const { default: handler } = await import('../api/contact.ts');
const valid = {
  name: 'Offline Test Visitor',
  phone: '+1 (202) 555-0100',
  email: 'visitor@example.invalid',
  area: 'Test area',
  service: 'Aluminium windows',
  message: 'Please provide a fictional test quotation.',
};

async function request(body = valid, { method = 'POST', ip = '192.0.2.' + nextIp++ } = {}) {
  const result = { status: undefined, headers: {}, body: undefined };
  const res = {
    setHeader(name, value) { result.headers[name] = value; },
    status(code) { result.status = code; return this; },
    json(value) { result.body = value; return this; },
  };
  await handler({ method, headers: { 'x-forwarded-for': ip }, body }, res);
  return result;
}

await test('contact endpoint (offline)', async (t) => {
  t.after(() => {
    globalThis.fetch = originalFetch;
    console.error = originalConsoleError;
    for (const name of envNames) {
      if (originalEnv[name] === undefined) delete process.env[name];
      else process.env[name] = originalEnv[name];
    }
  });

  await t.test('rejects non-POST methods and advertises POST', async () => {
    const count = sent.length;
    const result = await request(valid, { method: 'GET' });
    assert.equal(result.status, 405);
    assert.equal(result.headers.Allow, 'POST');
    assert.equal(sent.length, count);
  });

  await t.test('null, malformed and non-object JSON return validation errors without crashing', async () => {
    const count = sent.length;
    for (const body of [null, 'null', '{broken', '', '[]', 'true', '42', '"text"', [], 42, false]) {
      const result = await request(body);
      assert.equal(result.status, 400);
      assert.match(result.body.error, /name, phone and requirement/);
    }
    assert.equal(sent.length, count);
  });

  await t.test('requires name, phone and requirement', async () => {
    const count = sent.length;
    for (const field of ['name', 'phone', 'message']) {
      for (const value of ['', '   ', null, 123, {}]) {
        const result = await request({ ...valid, [field]: value });
        assert.equal(result.status, 400);
        assert.match(result.body.error, /name, phone and requirement/);
      }
    }
    assert.equal(sent.length, count);
  });

  await t.test('rejects invalid phone and email formats', async () => {
    const count = sent.length;
    for (const phone of ['123456', '1234567890123456', 'call-me-5550100', '-------']) {
      const result = await request({ ...valid, phone });
      assert.equal(result.status, 400);
      assert.match(result.body.error, /valid phone/);
    }
    for (const email of ['missing-at.example', 'name@', 'name@example', 'name @example.invalid']) {
      const result = await request({ ...valid, email });
      assert.equal(result.status, 400);
      assert.match(result.body.error, /valid email/);
    }
    assert.equal(sent.length, count);
  });

  await t.test('enforces the body cap in UTF-8 bytes for parsed and string JSON', async () => {
    const count = sent.length;
    const body = { ...valid, message: String.fromCodePoint(0x1f642).repeat(2200) };
    const raw = JSON.stringify(body);
    assert.ok(raw.length < 8192);
    assert.ok(Buffer.byteLength(raw, 'utf8') > 8192);
    for (const value of [body, raw]) {
      const result = await request(value);
      assert.equal(result.status, 413);
      assert.equal(result.body.error, 'Request too large');
    }
    assert.equal(sent.length, count);
  });

  await t.test('honeypot accepts silently without invoking the email provider', async () => {
    const count = sent.length;
    const result = await request({ company: 'Automated test submission' });
    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { ok: true });
    assert.equal(sent.length, count);
  });

  await t.test('limits a repeated client after five requests and keeps other clients independent', async () => {
    const count = sent.length;
    const options = { ip: '198.51.100.10, 203.0.113.7' };
    for (let index = 0; index < 5; index++) {
      assert.equal((await request({ company: 'Test bot' }, options)).status, 200);
    }
    const limited = await request({ company: 'Test bot' }, { ip: '198.51.100.10' });
    assert.equal(limited.status, 429);
    assert.match(limited.body.error, /Too many requests/);
    assert.equal((await request({ company: 'Test bot' }, { ip: '198.51.100.11' })).status, 200);
    assert.equal(sent.length, count);
  });

  await t.test('rate-limit window expires', async () => {
    const originalNow = Date.now;
    let now = originalNow();
    Date.now = () => now;
    try {
      const options = { ip: '198.51.100.12' };
      for (let index = 0; index < 5; index++) {
        assert.equal((await request({ company: 'Test bot' }, options)).status, 200);
      }
      assert.equal((await request({ company: 'Test bot' }, options)).status, 429);
      now += 60_001;
      assert.equal((await request({ company: 'Test bot' }, options)).status, 200);
    } finally {
      Date.now = originalNow;
    }
  });

  await t.test('missing provider key gives a fallback error without attempting delivery', async () => {
    const count = sent.length;
    delete process.env.RESEND_API_KEY;
    try {
      const result = await request(valid);
      assert.equal(result.status, 503);
      assert.match(result.body.error, /call or WhatsApp/);
      assert.equal(sent.length, count);
    } finally {
      process.env.RESEND_API_KEY = 're_offline_test_placeholder';
    }
  });

  await t.test('provider rejection returns an error instead of false success', async () => {
    const count = sent.length;
    const previous = fetchResponse;
    fetchResponse = () => new Response(JSON.stringify({ name: 'validation_error', message: 'Offline rejection' }), {
      status: 422,
      headers: { 'content-type': 'application/json' },
    });
    try {
      const result = await request(valid);
      assert.equal(result.status, 502);
      assert.match(result.body.error, /call or WhatsApp/);
      assert.equal(sent.length, count + 1);
    } finally {
      fetchResponse = previous;
    }
  });

  await t.test('provider connection failure returns an error', async () => {
    const previous = fetchResponse;
    fetchResponse = () => { throw new Error('Offline simulated connection failure'); };
    try {
      const result = await request(valid);
      assert.equal(result.status, 502);
      assert.match(result.body.error, /call or WhatsApp/);
    } finally {
      fetchResponse = previous;
    }
  });

  await t.test('successful delivery preserves service and area, escapes HTML and supports JSON strings', async () => {
    const body = {
      ...valid,
      name: 'Test & <Team> "Double" \'Single\'',
      area: 'Lahore <West> & "Block"',
      service: '<script>test()</script> & Aluminium',
      message: '<img src=x onerror="test()">\nQuoted \'note\' & more',
    };
    const count = sent.length;
    const result = await request(JSON.stringify(body));
    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { ok: true });
    assert.equal(sent.length, count + 1);
    const delivery = sent.at(-1);
    assert.deepEqual(delivery.to, ['recipient@example.invalid']);
    assert.equal(delivery.from, 'Labbyak Website <sender@example.invalid>');
    assert.equal(delivery.reply_to, body.email);
    assert.equal(delivery.subject, 'New enquiry from ' + body.name + ' (' + body.area + ')');
    assert.ok(delivery.text.includes('Area: ' + body.area));
    assert.ok(delivery.text.includes('Service: ' + body.service));
    assert.ok(delivery.text.includes('Message:\n' + body.message));
    assert.ok(delivery.html.includes('Test &amp; &lt;Team&gt; &quot;Double&quot; &#039;Single&#039;'));
    assert.ok(delivery.html.includes('Lahore &lt;West&gt; &amp; &quot;Block&quot;'));
    assert.ok(delivery.html.includes('&lt;script&gt;test()&lt;/script&gt; &amp; Aluminium'));
    assert.ok(delivery.html.includes('&lt;img src=x onerror=&quot;test()&quot;&gt;<br>Quoted &#039;note&#039; &amp; more'));
    assert.ok(!delivery.html.includes('<script>'));
    assert.ok(!delivery.html.includes('<img '));
  });

  await t.test('commercial scope and visit request reach the notification without house fields', async () => {
    const result = await request({ ...valid, service: 'Commercial glazing & project BOQ', area: 'DHA Lahore', message: 'Test office, two floors' });
    assert.equal(result.status, 200);
    const delivery = sent.at(-1);
    assert.match(delivery.text, /Commercial glazing & project BOQ/);
    assert.match(delivery.html, /Commercial glazing &amp; project BOQ/);
    assert.match(delivery.text, /DHA Lahore/);
    assert.match(delivery.text, /Test office, two floors/);
    assert.doesNotMatch(delivery.text, /Plot size|Work needed/);
  });

  await t.test('all house options reach both email versions without shortening the requirement', async () => {
    const message = "x".repeat(3000);
    const details = {
      service: 'Whole-house glass & windows', size: '2 kanal', stage: 'Grey structure',
      scope: ['Doors', 'uPVC windows'], start: '1–3 months', drawings: 'Yes', units: '4',
    };
    const result = await request({ ...valid, ...details, message });
    assert.equal(result.status, 200);
    const delivery = sent.at(-1);
    for (const [label, value] of Object.entries({
      'Plot size': '2 kanal', 'Current stage': 'Grey structure', 'Work needed': 'Doors, uPVC windows',
      'Drawings or window list': 'Yes', 'Expected start': '1–3 months', Units: '4',
    })) {
      assert.ok(delivery.text.includes(label + ': ' + value));
      assert.ok(delivery.html.includes('<strong>' + label + '</strong></td><td>' + value + '</td>'));
    }
    assert.ok(delivery.text.endsWith(message));
    assert.ok(delivery.html.includes('Whole-house glass &amp; windows'));
    assert.equal((await request({ ...valid, service: details.service })).status, 200);
    assert.equal((await request({ ...valid, size: '2 kanal', scope: ['Doors'] })).status, 200);
    assert.doesNotMatch(sent.at(-1).text, /Plot size|Work needed/);
  });

  await t.test('rejects invalid house choices and malformed lists before delivery', async () => {
    const count = sent.length;
    for (const invalid of [
      { size: 'unknown' }, { stage: {} }, { units: '-2' }, { units: 10 }, { drawings: false },
      { start: '<b>now</b>' }, { scope: 'Doors' }, { scope: [null] }, { scope: ['Other'] },
    ]) {
      const result = await request({ ...valid, service: 'Whole-house glass & windows', ...invalid });
      assert.equal(result.status, 400);
    }
    assert.equal(sent.length, count);
  });

  await t.test('provider HTTP success with no message ID is not acceptance', async () => {
    const previous = fetchResponse;
    fetchResponse = () => new Response('{}', { status: 200 });
    try { assert.equal((await request()).status, 502); }
    finally { fetchResponse = previous; }
  });

  await t.test('email is optional and omitted from reply-to when absent', async () => {
    const result = await request({ ...valid, email: '', area: '', service: '' });
    assert.equal(result.status, 200);
    const delivery = sent.at(-1);
    assert.ok(!Object.hasOwn(delivery, 'reply_to'));
    assert.ok(delivery.text.includes('Email: -'));
    assert.ok(delivery.text.includes('Area: -'));
    assert.ok(delivery.text.includes('Service: -'));
  });
});
