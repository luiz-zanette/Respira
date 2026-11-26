# Respira — chatbot educativo sobre DPOC

Protótipo web acadêmico. As respostas frequentes funcionam no navegador; perguntas abertas são processadas por uma Cloudflare Pages Function com Workers AI. O chatbot não diagnostica nem substitui atendimento profissional.

## Como usar

- Abra o link HTTPS publicado em um navegador moderno. Não é preciso baixar um modelo, instalar aplicativo, abrir terminal ou criar uma conta/chave de IA.
- Respostas frequentes, como “O que é espirometria?”, são produzidas localmente.
- Perguntas abertas exigem conexão com o site publicado e confirmação de privacidade. A mensagem é enviada ao serviço da Cloudflare para inferência. Não envie nomes, contatos, números de documento, prontuários ou dados identificáveis.
- Se a IA ficar indisponível ou a cota gratuita se esgotar, as respostas frequentes continuam disponíveis.

## Publicar uma vez e compartilhar

Esta versão usa uma plataforma: Cloudflare Pages para a página e a função, e o binding nativo Workers AI para gerar respostas. A chave/credencial de IA não vai para o navegador nem precisa ser copiada para código.

1. Envie os arquivos deste pacote para um repositório GitHub e conecte-o a um projeto Cloudflare Pages pelo painel web.
2. Defina a raiz (`/`) como diretório do projeto; não precisa de comando de build.
3. Em **Workers & Pages → seu projeto → Settings → Bindings → Add → Workers AI**, crie um binding com o nome `AI`.
4. Salve e faça novo deploy. Confirme HTTPS e teste uma pergunta aberta. Compartilhe o endereço `pages.dev` gerado.

Quem visita o chatbot só precisa abrir o link. Abrir `index.html` diretamente no computador (`file://`) permite usar respostas fixas, mas não ativa a função na nuvem; perguntas abertas precisam do endereço publicado.

## Privacidade e limites

- Respostas frequentes e cenários de validação ficam no navegador. Perguntas abertas saem do dispositivo e são processadas pela Cloudflare Workers AI após a confirmação do visitante.
- A Cloudflare declara que, em inferência padrão sem recursos que armazenem conteúdo, entradas e saídas não são retidas após o processamento e não são usadas para treinar modelos. Metadados operacionais de uso podem ser retidos. Não habilite logs de prompts/respostas nem adicione um gateway que armazene conversas. [Política de uso de dados](https://developers.cloudflare.com/workers-ai/platform/data-usage/)
- Workers AI oferece cota compartilhada de **10.000 Neurons por dia** no plano Free, sujeita aos limites e alterações do serviço. Quando a cota acaba, novas operações falham até a renovação; não habilite o plano pago se não quiser cobranças. [Preços e cota](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- A função limita a mensagem a 1000 caracteres, rejeita chamadas de outra origem, não persiste nem registra perguntas/respostas e trata sinais urgentes antes de chamar o modelo. A checagem de origem não autentica visitantes nem impede abuso direto do endpoint.
- O modelo pode errar. O protótipo não foi validado clinicamente e não deve orientar diagnóstico, prescrição, tratamento ou atendimento real. Não usar com dados reais de pacientes.

## Google Sites

O Google Sites pode incorporar uma página publicada por URL ou uma web app do Apps Script. Ele não substitui a função de servidor que mantém a chamada à IA e a chave segura. Usá-lo exigiria publicar a aplicação/API em outro serviço e depois incorporar o link, ou criar um backend adicional no Apps Script. Para reduzir o número de serviços e configurações, este pacote fica em Cloudflare Pages + Workers AI.

## Arquivos

- `index.html`: interface, respostas locais e chamada HTTPS ao endpoint.
- `functions/api/chat.js`: função que valida pedido e chama Workers AI.
- `_headers`: cabeçalhos básicos de segurança para os arquivos do site.
- `PROTOCOLO_VALIDACAO_DPOC.md`: objetivo, limites, privacidade, rubrica e cenários simulados.

## Documentação oficial

- [Workers AI — preços e cota gratuita](https://developers.cloudflare.com/workers-ai/platform/pricing/)
- [Workers AI — uso de dados](https://developers.cloudflare.com/workers-ai/platform/data-usage/)
- [Workers AI — Gemma 4 26B](https://developers.cloudflare.com/workers-ai/models/gemma-4-26b-a4b-it/)
- [Configurar bindings em Pages Functions](https://developers.cloudflare.com/pages/functions/bindings/)
- [Google Sites — incorporar páginas e web apps](https://support.google.com/sites/answer/90569)
- [Google Apps Script — publicar e incorporar web apps](https://developers.google.com/apps-script/guides/web)
