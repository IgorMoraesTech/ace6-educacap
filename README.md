# EducaCap — Mural Escolar

**MVP acadêmico da ACE VI · Sistemas de Informação · 2026.2**

Aplicação web responsiva para consultar avisos e datas escolares. Sua hipótese de uso surgiu de demandas relacionadas à comunicação escolar encontradas na escuta comunitária. **Ainda requer validação formal com o beneficiário.**

> **Atenção:** esta é uma **demonstração não oficial**. Os cinco avisos e as datas incluídas são **fictícios**. O site não representa o Conselho Municipal de Educação nem qualquer escola.

## O que faz

- Lista comunicados por categoria e data;
- Pesquisa palavras, com ou sem acentos;
- Filtra por categoria;
- Exibe detalhes dos avisos;
- Mostra próximas datas em uma agenda;
- Salva favoritos localmente neste navegador;
- Tem interface adaptada a celular e computador;
- Permite consulta offline após o primeiro acesso online, em navegadores compatíveis.

Não há cadastro, banco de dados, anúncios, rastreamento nem pedido de permissão do dispositivo. **Os favoritos são armazenados somente no navegador do próprio usuário.**

## Como executar

Precisa apenas de Python 3 e um navegador atualizado.

```bash
git clone https://github.com/IgorMoraesTech/ace6-educacap.git
cd ace6-educacap
python3 -m http.server 8000
```

Abra **http://localhost:8000**. Não abra `index.html` diretamente como arquivo, porque isso pode impedir a leitura de `data/avisos.json`.

## Como publicar no GitHub Pages

1. Entre no repositório, abra **Settings → Pages**.
2. Em **Build and deployment**, escolha **Deploy from a branch**.
3. Selecione a branch **main** e a pasta **/(root)**.
4. Salve e utilize o link fornecido pelo GitHub quando a publicação estiver concluída.
5. Abra o link no celular ou computador do beneficiário e teste as três tarefas descritas adiante.

A publicação precisa ser habilitada pelo responsável do repositório. Não se deve anunciar um link público antes de confirmar que funciona.

## Como atualizar os avisos

Edite **[data/avisos.json](data/avisos.json)** pelo GitHub. **Somente pessoas com permissão de escrita no repositório podem publicar avisos; visitantes apenas consultam.** Antes de publicar algo real, obtenha autorização da instituição e retire os exemplos fictícios.

Cada aviso tem os campos:

```json
{
  "id": "aviso-001",
  "titulo": "Título confirmado",
  "categoria": "Avisos",
  "dataPublicacao": "2026-12-03",
  "dataEvento": null,
  "resumo": "Breve descrição.",
  "texto": "Conteúdo aprovado pela instituição.",
  "fonte": "Setor responsável",
  "exemplo": false
}
```

As categorias reconhecidas são: `Avisos`, `Matrículas`, `Reuniões`, `Eventos`, `Serviços`. Datas no formato `AAAA-MM-DD`; `dataEvento` pode ser `null`. IDs não podem se repetir.

**Não publique** dados pessoais, listas de presença, CPFs, autorizações de imagem, nomes dos entrevistados ou detalhes identificáveis das entrevistas. O histórico do GitHub é público.

## Testes

Em um computador com Node.js 22:

```bash
node --check app.js
node --check sw.js
node tests/validate-data.mjs
```

Essas verificações também são executadas pelo GitHub Actions. O teste de código não substitui os testes no dispositivo do beneficiário.

### Teste de aceitação com beneficiário

1. Abrir o endereço publicado no dispositivo real.
2. Encontrar um comunicado pela busca.
3. Filtrar por categoria e ler o conteúdo.
4. Identificar uma data na agenda e salvar um favorito.
5. Desativar a internet após a primeira visita e conferir se a cópia local abre.
6. Confirmar se a pessoa consegue cumprir as tarefas sozinha e registrar a opinião dela, mesmo se for negativa.

## Requisitos de confiabilidade

| Critério | Como o MVP responde |
| --- | --- |
| Seguro | Não solicita permissões ou dados pessoais. |
| Funcional | Interface responsiva e cache offline depois da primeira visita, sujeito a teste no aparelho real. |
| Honesto | Dados fictícios são identificados e favoritos ficam só no navegador. |
| Responsável | Código e instruções neste repositório; suporte da equipe limitado ao semestre 2026.2. Manutenção posterior depende de acordo com a instituição. |

## Estrutura do código

- `index.html` — estrutura da interface.
- `styles.css` — apresentação e responsividade.
- `app.js` — busca, filtros, favoritos, agenda e detalhes.
- `data/avisos.json` — comunicados.
- `sw.js` — cache offline.
- `manifest.webmanifest` — metadados para instalação em navegadores compatíveis.
- `tests/validate-data.mjs` — validação de campos e IDs.
- `.github/workflows/validacao.yml` — testes automáticos.

## Documentação da ACE

- [Escopo para validar com beneficiário](docs/escopo-validacao.md)
- [Roteiro de devolutiva (oficina de segurança)](docs/roteiro-devolutiva.md)
- [Treinamento e entrega](docs/guia-treinamento.md)
- [Checklist oficial de pendências](docs/checklist-ace.md)

### Participação da equipe

O enunciado exige **participação efetiva dos cinco integrantes**, não um número mínimo de commits por integrante. Desenvolvimento, levantamento, oficina, testes, documentação e treinamento podem ser divididos, mas o relatório deve registrar **somente contribuições reais**. Algumas disciplinas podem exigir evidências adicionais no GitHub.

## Situação da ACE

O código é um **MVP demonstrativo**. Não equivale à validação do beneficiário, à devolutiva de 60–90 minutos, à entrega em funcionamento, ao treinamento nem à assinatura do relato de impacto. Esses passos devem acontecer efetivamente com a comunidade e ser documentados conforme o enunciado.

Projeto acadêmico: ACE VI — O App Que Falta, Sistemas de Informação, UniCatólica, 2026.2.
