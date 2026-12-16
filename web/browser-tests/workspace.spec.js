import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
test('local graphical encrypt/decrypt flow and wrong password',async({page})=>{
  const password='Aevum test-only phrase 2026';
  const text='Aevum test • こんにちは';
  const external=[];
  page.on('request',req=>{if(!req.url().startsWith('http://127.0.0.1:4173/')&&!req.url().startsWith('blob:'))external.push(req.url());});
  await page.goto('/');
  await page.locator('#newpass').fill(password);
  await page.locator('#confirm').fill(password);
  await page.locator('#generate').click();
  await expect(page.locator('#keyresults')).toBeVisible({timeout:30000});
  async function download(id){const promise=page.waitForEvent('download');await page.locator(id).click();return await (await promise).path();}
  const pub=await download('#pubsave'),priv=await download('#privsave');
  await page.getByRole('button',{name:'Encrypt Protect text or files'}).click();
  await page.locator('#recipient').setInputFiles({name:'public.json',mimeType:'application/json',buffer:await readFile(pub)});
  await page.locator('#check').click();
  await expect(page.locator('#recipientfp')).toHaveText(/^[0-9a-f]{96}$/);
  await page.locator('#message').fill(text);
  await page.locator('#verifiedcheck').check();
  await page.locator('#seal').click();
  await expect(page.locator('#sealedSave')).toBeVisible({timeout:30000});
  const envelope=await download('#sealedSave');
  await page.locator('[data-panel=inspect]').click();
  await page.locator('#inspectfile').setInputFiles({name:'bad.aevum',mimeType:'application/json',buffer:Buffer.from('{}')});
  await page.locator('#inspectbutton').click();
  await expect(page.locator('#inspectresult')).toBeHidden();
  await page.locator('#inspectfile').setInputFiles({name:'message.aevum',mimeType:'application/json',buffer:await readFile(envelope)});
  await page.locator('#inspectbutton').click();
  await expect(page.locator('#inspectresult')).toBeVisible();
  await expect(page.locator('#inspectversion')).toHaveText('Aevum envelope v1');
  await page.locator('#inspectdecrypt').click();
  await expect(page.locator('#decrypt')).toBeVisible();
  await page.locator('#privatekey').setInputFiles({name:'private.json',mimeType:'application/json',buffer:await readFile(priv)});
  await page.locator('#unlock').fill('not the right password');
  await page.locator('#open').click();
  await expect(page.locator('#status')).toContainText('could not be unlocked',{timeout:30000});
  await expect(page.locator('#plainSave')).toBeHidden();
  await page.locator('#unlock').fill(password);
  await page.locator('#open').click();
  await expect(page.locator('#plainSave')).toBeVisible({timeout:30000});
  const plain=await download('#plainSave');
  expect((await readFile(plain)).toString('utf8')).toBe(text);
  await page.locator('#clear').click();
  await expect(page.locator('#plainSave')).toBeHidden();
  expect(external).toEqual([]);
});

test('responsive workspace, theme and guide navigation',async({page})=>{await page.setViewportSize({width:375,height:812});await page.goto('/');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.locator('#theme').click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.locator('[data-panel=guide]').click();await expect(page.locator('#guide')).toBeVisible();await page.locator('#startguide').click();await expect(page.locator('#identity')).toBeVisible();await page.locator('#clear').click();await expect(page.locator('#textcount')).toHaveText('0 bytes');});

test('integrity and random secret tools',async({page})=>{await page.goto('/');await page.locator('#randompass').click();const p=await page.locator('#newpass').inputValue();expect(p).toHaveLength(32);await expect(page.locator('#confirm')).toHaveValue(p);await page.locator('#showpass').click();await expect(page.locator('#newpass')).toHaveAttribute('type','text');await page.locator('[data-panel=integrity]').click();await page.locator('#digestfile').setInputFiles({name:'abc.txt',mimeType:'text/plain',buffer:Buffer.from('abc')});await page.locator('#expected').fill('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');await page.locator('#digest').click();await expect(page.locator('#digestmatch')).toHaveText('Digest matches.');await page.locator('#expected').fill('0'.repeat(64));await expect(page.locator('#digestresult')).toBeHidden();await page.locator('#digest').click();await expect(page.locator('#digestmatch')).toContainText('does not match');await page.locator('#clear').click();await expect(page.locator('#newpass')).toHaveAttribute('type','password');});

test('restore identity after reload and self-encrypt a binary file',async({page})=>{const pass='Test identity recovery 2026';await page.goto('/');await page.locator('#newpass').fill(pass);await page.locator('#confirm').fill(pass);await page.locator('#generate').click();await expect(page.locator('#keyresults')).toBeVisible({timeout:30000});async function save(id){const event=page.waitForEvent('download');await page.locator(id).click();return await event;}const privateFile=await readFile(await (await save('#privsave')).path());await page.reload();await page.locator('#restorebox summary').click();await page.locator('#restorefile').setInputFiles({name:'private.json',mimeType:'application/json',buffer:privateFile});await page.locator('#restorepass').fill(pass);await page.locator('#restore').click();await expect(page.locator('#status')).toContainText('recovery test passed',{timeout:30000});await save('#pubsave');await save('#privsave');await page.locator('#usekey').click();await expect(page.locator('#encrypt')).toBeVisible();await page.locator('#verifiedcheck').check();await page.locator('#source').selectOption('file');const binary=Buffer.from([0,255,10,42,0,128]);await page.locator('#plainfile').setInputFiles({name:'sample.bin',mimeType:'application/octet-stream',buffer:binary});await page.locator('#seal').click();await expect(page.locator('#sealedSave')).toBeVisible({timeout:30000});const encrypted=await readFile(await (await save('#sealedSave')).path());await page.locator('[data-panel=decrypt]').click();await page.locator('#envelope').setInputFiles({name:'sample.aevum',mimeType:'application/json',buffer:encrypted});await page.locator('#usecurrent').check();await page.locator('#unlock').fill(pass);await page.locator('#open').click();await expect(page.locator('#plainSave')).toBeVisible({timeout:30000});await page.locator('#recoveredname').fill('sample.bin');const recovered=await save('#plainSave');expect(recovered.suggestedFilename()).toBe('sample.bin');expect(await readFile(await recovered.path())).toEqual(binary);await page.locator('#clear').click();await expect(page.locator('#privatehint')).toHaveText('No loaded identity.');});

test('product gallery opens each actual workspace',async({page})=>{await page.goto('/');await expect(page.locator('[data-launch]')).toHaveCount(7);for(const id of ['identity','encrypt','decrypt','integrity','inspect','details','guide']){await page.locator('[data-launch='+id+']').click();await expect(page.locator('#'+id)).toBeVisible();await expect(page.locator('[data-panel='+id+']')).toHaveAttribute('aria-pressed','true');}await page.setViewportSize({width:375,height:812});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);});

test('editorial homepage and navigation',async({page})=>{await page.goto('/');await expect(page.locator('.feature-stage')).toHaveCount(7);await expect(page.locator('.hero h1')).toContainText('Beyond time.');await page.locator('[data-open=encrypt]').click();await expect(page.locator('#encrypt')).toBeVisible();await page.setViewportSize({width:375,height:812});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);});

test('Titanium palette uses neutral white and graphite in both modes',async({page})=>{await page.goto('/');const palette=()=>page.evaluate(()=>{const s=getComputedStyle(document.documentElement);return ['--bg','--ink','--accent'].map(x=>s.getPropertyValue(x).trim())});expect(await palette()).toEqual(['#ffffff','#20242c','#155cbb']);await page.locator('#theme').click();expect(await palette()).toEqual(['#15171b','#f0f2f6','#93baff']);await expect(page.locator('[data-launch]')).toHaveCount(7);});
