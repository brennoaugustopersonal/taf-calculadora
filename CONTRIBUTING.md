# Contribuindo / Contributing

Obrigado pelo interesse! / Thanks for your interest!

## Regras simples / Ground rules

1. **Zero dependências** — a biblioteca e a página devem continuar funcionando sem
   `npm install`. / **Zero dependencies** — the library and page must keep working
   with no `npm install`.
2. **Nada de mínimos oficiais sem fonte** — tabelas de referência são exemplos
   genéricos e devem continuar claramente marcadas como exemplo, com o aviso para
   verificar o edital. Se propuser dados de um edital real, cite a fonte oficial.
   / **No official minimums without a source** — reference tables are generic
   examples and must stay clearly labelled as such, with the "check the official
   edital" warning. Cite the official source for any real exam data.
3. **Sem dados pessoais** em código, testes ou exemplos.
   / **No personal data** in code, tests or examples.
4. Toda função nova precisa de teste em `test/` (`node:test`).
   / Every new function needs a test in `test/` (`node:test`).

## Rodando os testes / Running tests

```bash
npm test
```

## Página / Web page

```bash
python3 -m http.server 8000   # http://localhost:8000
```

Abra uma issue antes de mudanças grandes. PRs pequenos e focados são bem-vindos.
Open an issue before large changes. Small, focused PRs are welcome.
