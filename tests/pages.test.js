const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const pageScript = name => readFileSync(path.join(__dirname, '..', name), 'utf8')
    .match(/<script>([\s\S]*?)<\/script>/)[1];
const quietConsole = {error() {}};

async function dns(response) {
    const output = {textContent: ''};
    await vm.runInNewContext(pageScript('index1.html'), {
        console: quietConsole,
        document: {getElementById: () => output},
        fetch: async () => response,
    });
    return output.textContent;
}

test('DNS picks an IPv4 A record rather than an initial CNAME', async () => {
    assert.equal(await dns({ok: true, json: async () => ({
        Status: 0, Answer: [{type: 5, data: 'example.invalid.'}, {type: 1, data: '192.0.2.1'}]
    })}), '192.0.2.1');
});
test('DNS handles empty answers and nonzero response status', async () => {
    assert.equal(await dns({ok: true, json: async () => ({Status: 0, Answer: []})}), 'Unable to retrieve IP');
    assert.equal(await dns({ok: true, json: async () => ({Status: 3})}), 'Unable to retrieve IP');
});
test('DNS HTTP failure is not treated as a successful response', async () => {
    assert.equal(await dns({ok: false, status: 503, json: async () => ({Status: 0, Answer: [{type: 1, data: '192.0.2.1'}]})}), 'Error retrieving IP');
});

function consolePage(fetch) {
    const target = {innerHTML: '', textContent: '', setAttribute(name, value) { this[name] = value; }};
    const sandbox = {console: quietConsole, fetch, document: {
        getElementById: () => target,
        addEventListener() {},
    }};
    vm.runInNewContext(pageScript('index2.html'), sandbox);
    return {target, loadContent: sandbox.loadContent};
}

test('Dashboard displays a failure message without injecting HTTP error HTML', async () => {
    const {target, loadContent} = consolePage(async () => ({ok: false, status: 404, text: async () => '<h1>404</h1>'}));
    let notified = 0;
    await loadContent('body.html', 'content-body', error => {assert.ok(error); notified++;});
    assert.equal(target.innerHTML, '');
    assert.match(target.textContent, /Dashboard unavailable/);
    assert.equal(target.role, 'status');
    assert.equal(notified, 1);
});
test('Menu displays a failure message on rejected requests', async () => {
    const {target, loadContent} = consolePage(async () => {throw Error('offline');});
    await loadContent('menu.html', 'menu');
    assert.match(target.textContent, /Menu unavailable/);
});
test('Successful content is still rendered', async () => {
    const {target, loadContent} = consolePage(async () => ({ok: true, text: async () => '<p>Ready</p>'}));
    await loadContent('body.html', 'content-body');
    assert.equal(target.innerHTML, '<p>Ready</p>');
});
