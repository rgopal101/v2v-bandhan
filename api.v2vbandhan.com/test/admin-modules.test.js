import { test } from 'node:test';
import assert from 'node:assert/strict';

const modules = ['users', 'login-history', 'menus', 'menu-permissions', 'tags', 'members', 'countries', 'states', 'cities', 'membership-plans', 'website-pages', 'blogs', 'online-leads', 'registrations', 'testimonials', 'local-leads', 'contacts'];

test('16 menu-backed modules and contact inquiries have independent route, controller, and model files', async () => {
  for (const name of modules) {
    const [route, controller, model] = await Promise.all([
      import(`../src/routes/${name}.js`),
      import(`../src/controllers/${name}.js`),
      import(`../src/models/${name}.js`),
    ]);
    assert.equal(typeof route.default, 'function', `${name} route`);
    assert.equal(typeof controller.list, 'function', `${name} list controller`);
    assert.equal(typeof controller.view, 'function', `${name} view controller`);
    assert.equal(typeof model.list, 'function', `${name} list model`);
    assert.equal(typeof model.getById, 'function', `${name} view model`);
  }
});

test('CRUD functions are module-owned and login history remains read-only', async () => {
  for (const name of modules.filter(name => name !== 'login-history')) {
    const controller = await import(`../src/controllers/${name}.js`);
    const model = await import(`../src/models/${name}.js`);
    assert.equal(typeof controller.update, 'function', `${name} update controller`);
    assert.equal(typeof controller.remove, 'function', `${name} delete controller`);
    assert.equal(typeof model.update, 'function', `${name} update model`);
    assert.equal(typeof model.remove, 'function', `${name} delete model`);
  }
  const readOnly = await import('../src/controllers/login-history.js');
  assert.equal(readOnly.create, undefined);
  assert.equal(readOnly.update, undefined);
  assert.equal(readOnly.remove, undefined);
});
