const fs = require('node:fs');
const names = {"1300300":"Autazes","1301100":"Careiro","1301159":"Careiro da Várzea","1301852":"Iranduba","1301902":"Itacoatiara","1302009":"Itapiranga","1302504":"Manacapuru","1302553":"Manaquiri","1302603":"Manaus","1303205":"Novo Airão","1303536":"Presidente Figueiredo","1303569":"Rio Preto da Eva","1304005":"Silves"};
const path = 'public/municipios.json';
const data = JSON.parse(fs.readFileSync(path,'utf8'));
data.features = data.features.filter(f => names[f.properties.codarea]);
for (const f of data.features) f.properties.nome = names[f.properties.codarea];
if (data.features.length !== 13) throw Error('Recorte incompleto');
fs.writeFileSync(path, JSON.stringify(data));
