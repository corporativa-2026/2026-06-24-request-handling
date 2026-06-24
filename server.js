import { createServer } from 'node:http';

const defaultToken = 'super-secret-token';
const defaultPort = 8080;
let server = null;

const nomes = {
  'pt': ['Roberta', 'João Pedro'],
  'es': ['Eduardo', 'Marina'],
  'en': ['Anthony', 'Tyler', 'Matheus', 'Henrick'],
  'it': ['Gabrielle', 'Cecília'],
  'jp': ['Kazu', 'Daniel'],
};

export async function startServer(port = defaultPort) {
  if (server) {
    return Promise.reject(new Error('Server já foi iniciado'));
  } else {
    return new Promise((resolve, reject) => { // handler da requisição HTTP
      server = createServer(function requestListener(request, response) {
        console.log('Recebendo nova requisição:');
        console.log('Método:', request.method);
        console.log('Headers', request.headers);
        console.log('URL', request.url);
        console.log('Language:', request.headers['accept-language']);
        const url = new URL(request.url, `http://localhost:${port}`);
        console.log('URL parseada:', url);
        console.log('Caminho:', url.pathname);
        console.log('Parâmetro "a":', url.searchParams.get('a'));
        // mínimo obrigatório para formar uma resposta HTTP válida
        response.setHeader('Content-Type', 'text/plain; charset=utf8');

        if (request.headers['authorization'] !== `Bearer ${defaultToken}`) {
          response.writeHead(401); // Unauthorized
          response.end('Você não está autenticado');
          return;
        }

        if (url.pathname === '/nomes') { // LER, ESCREVER, EXCLUIR, ATUALIZAR? LER/OBTER
          if (request.method === 'GET') {
            const language = request.headers['accept-language'];
            if (nomes[language]) {
              // response.setHeader('Content-Type', 'text/plain; charset=utf8'); // tipo de conteúdo
              response.writeHead(200, 'Ok'); // status code e status message
              const length = nomes[language].length;
              const nome = nomes[language][Math.floor(Math.random() * length)];
              response.end(`Sugerimos o nome ${nome}`); // body da resposta
              return;
            } else {
              response.writeHead(406);
              response.end(`O idioma ${language} não é suportado por este servidor`);
              return;
            }
          }
          response.writeHead(405);
          response.end(`O método ${request.method} não é aceito por este servidor`);
          return;
        }

        response.writeHead(404);
        response.end(`O recurso ${url.pathname} não existe neste servidor`);
      }).listen(port, () => {
        resolve(`O servidor foi iniciado na porta ${port}`);
      }).on('error', (error) => {
        reject(error);
      });
    });
  }
}

