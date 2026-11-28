# Cardápio

Mini sistema pessoal para organizar alimentos e planejar refeições durante a semana.

## Como usar

1. Abra o endereço publicado do projeto.
2. Em **Alimentos**, cadastre suas opções e escolha uma categoria.
3. Em **Meu cardápio**, adicione cada opção ao dia e à refeição desejados.
4. Edite ou exclua alimentos quando precisar.

## Dados

Os dados são salvos no banco PostgreSQL do Neon por meio de uma API na Vercel. Cada navegador recebe um identificador próprio, mantendo os dados separados entre usuários e permitindo recuperar as informações no mesmo navegador.

## Publicação

Projeto estático, sem dependências ou etapa de build. Pode ser publicado diretamente na Vercel como projeto **Other** (ou Static) usando a raiz do repositório.
