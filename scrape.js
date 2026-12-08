import * as fs from 'fs';  
import * as cheerio from 'cheerio';

function replacer(key, value) {
  if(key === "preco"){
    return parseFloat(value.slice(1));
  }
  if(key === "disponibilidade"){
    return value.trim();
  }
  if(key === "link"){
    return "https://books.toscrape.com/catalogue/"+value;
  }
  return value;
}

const url = new URL("https://books.toscrape.com/catalogue/");

async function parseHtml(page){
  const nUrl = new URL(page,  url);

  let html = await fetch(nUrl);
  let text = await html.text();
  
  const $ = cheerio.load(text);

  const data = $.extract({
    livro: [{
      selector: 'article.product_pod',
      value: {
        nome: {
          selector: 'h3 a',
          value: 'title',
        },
        preco: 'p.price_color',
        disponibilidade: 'p.availability',   
        link: {
          selector: 'h3 a',
          value: 'href'
        }
      },
    }],
  });

  const dataJson = JSON.stringify(data, replacer, 2);

  fs.writeFileSync("livros.json", dataJson, {flag: 'a'});

  let nPage = $('.next');
  if (!nPage) {
    return;
  }
  return parseHtml(nPage);
}

parseHtml('page-1.html');
