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
  await page.getByRole('button',{name:'Decrypt Recover protected data'}).click();
  await page.locator('#envelope').setInputFiles({name:'message.aevum',mimeType:'application/json',buffer:await readFile(envelope)});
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
