import {expect,test} from '@playwright/test';

test('a página inicial leva ao bairro procurado',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{level:1})).toHaveText('Assaltos em Manaus, bairro por bairro');
 await expect(page.locator('.heroMapa svg a')).toHaveCount(63);
 await page.getByRole('textbox',{name:'Nome do bairro'}).fill('centro');
 await page.getByRole('button',{name:'Ver no mapa'}).click();
 await expect(page).toHaveURL(/\/mapa\?busca=centro/);
 await expect(page.getByRole('heading',{level:1})).toHaveText('Centro');
});

test('a barra de faixa da página inicial filtra o mapa',async({page})=>{
 await page.goto('/');
 await page.getByRole('link',{name:/644–1\.119.*4 bairros/}).click();
 await expect(page).toHaveURL(/\/mapa\?faixa=5/);
 await expect(page.getByText('4 bairros na faixa selecionada')).toBeVisible();
});

test('o mapa abre sem o banco e a busca encontra bairros com acento',async({page})=>{
 await page.goto('/mapa');
 await expect(page.getByText('4 bairros na maior faixa')).toBeVisible();
 const busca=page.getByRole('textbox',{name:'Buscar bairro em Manaus'});
 await busca.fill('sao jorge');
 await page.locator('.suggestions').getByRole('button',{name:/São Jorge/}).click();
 await expect(page.getByRole('heading',{level:1})).toHaveText('São Jorge');
 await page.getByRole('link',{name:'Abrir a página do bairro'}).click();
 await expect(page).toHaveURL(/\/bairros\/sao-jorge$/);
});

test('a página do bairro mostra a faixa, os vizinhos e a imagem para compartilhar',async({page,request})=>{
 await page.goto('/bairros/centro');
 await expect(page.getByRole('heading',{level:1})).toContainText('Centro');
 await expect(page.getByText(/Faixa \d de 6/)).toBeVisible();
 const og=await page.locator('meta[property="og:image"]').getAttribute('content');
 expect(og).toContain('/bairros/centro/opengraph-image');
 const imagem=await request.get(new URL(og!).pathname);
 expect(imagem.status()).toBe(200);
 expect(imagem.headers()['content-type']).toBe('image/png');
});

test('um bairro que não existe dá 404',async({request})=>{
 expect((await request.get('/bairros/nao-existe')).status()).toBe(404);
});

test('a lista dos 63 bairros leva a cada página',async({page})=>{
 await page.goto('/bairros');
 await page.getByRole('link',{name:/Adrianópolis/}).first().click();
 await expect(page).toHaveURL(/\/bairros\/adrianopolis$/);
});

test('os dados municipais abrem pelo arquivo do repositório',async({page})=>{
 await page.goto('/dados');
 await expect(page.getByText('Roubo a transeunte em Manaus')).toBeVisible();
 await expect(page.getByText('Carregando indicadores…')).toBeHidden();
});

test('sem banco, o formulário de relato avisa que o envio está pausado',async({page})=>{
 await page.goto('/comunidade');
 await expect(page.getByRole('heading',{name:'Relatar uma ocorrência'})).toBeVisible();
 await expect(page.getByText('Envio de relatos indisponível no momento.')).toBeVisible();
 await expect(page.getByRole('button',{name:'Enviar relato'})).toHaveCount(0);
});
