# Conversor de Criptomoedas

Um conversor de criptomoedas simples e funcional. Desenvolvido com JavaScript vanilla, HTML5 e CSS3, utilizando a API pública gratuita do CoinGecko.

## Características

- Conversão de 10 criptomoedas principais para 7 moedas fiduciárias
- Swapper rápido para inverter moedas
- Atualização de preços em tempo real via API CoinGecko
- Cache local para otimizar chamadas à API
- Dados de mercado: preço, variação 24h, capitalização e volume
- Log do sistema em tempo real

## Criptomoedas Suportadas

- Bitcoin (BTC)
- Ethereum (ETH)
- Cardano (ADA)
- Ripple (XRP)
- Solana (SOL)
- Polkadot (DOT)
- Dogecoin (DOGE)
- Litecoin (LTC)
- Polygon (MATIC)
- Chainlink (LINK)

## Moedas Fiduciárias Suportadas

- USD - Dólar Americano
- EUR - Euro
- GBP - Libra Esterlina
- JPY - Iene Japonês
- BRL - Real Brasileiro
- AUD - Dólar Australiano
- CAD - Dólar Canadense

## Como Usar

### 1. Abrir a Aplicação
Simplesmente abra o arquivo `index.html` em qualquer navegador moderno (Chrome, Firefox, Safari, Edge).

```bash
# No Windows
start index.html

# No macOS
open index.html

# No Linux
xdg-open index.html
```

### 2. Fazer uma Conversão

1. **Digite o valor**: Insira a quantidade na caixa de entrada
2. **Escolha as moedas**:
   - Selecione a criptomoeda de origem (esquerda)
   - Selecione a moeda de destino (direita)
3. **Clique em "EXECUTAR CONVERSÃO"**: Ou pressione Enter
4. **Veja o resultado**: O valor convertido aparecerá destacado

### 3. Inverter Moedas
Clique no botão com ícone **⇄** para inverter rapidamente as moedas selecionadas.

## Arquitetura

```
ConversorDeMoedas/
├── index.html      # Estrutura HTML e interface
├── style.css       # Estilos e animações
├── script.js       # Lógica e integração com API
└── README.md       # Documentação (este arquivo)
```

## Detalhes Técnicos

### API Utilizada
- **CoinGecko API v3** (https://api.coingecko.com)
- Gratuita, sem autenticação necessária
- Limite: 10-50 chamadas/minuto (mais que suficiente)

### Cache
- Implementado cache local com timeout de 1 minuto
- Reduz chamadas desnecessárias à API
- Melhora performance e responsividade

### Responsividade
- Design adaptável para mobile, tablet e desktop
- Layout de coluna única em telas pequenas
- Layout de 2 colunas em telas grandes

## Funcionalidades Avançadas

### Log do Sistema
Todas as operações são registradas no painel "Log do Sistema":
- Operações bem-sucedidas
- Informações gerais
- Avisos
- Erros

### Status do Sistema
O indicador de status no topo mostra quando o sistema está operacional (ponto verde pulsante).

### Atualização Automática
Os detalhes de mercado são atualizados automaticamente a cada 2 minutos, mantendo as informações sempre frescas.

## Navegadores Suportados

- Chrome/Chromium 60+
- Firefox 55+
- Safari 12+
- Edge 79+
- Qualquer navegador moderno com suporte a ES6

## Otimizações

- Zero dependências externas (vanilla JavaScript)
- Bundle pequeno (~30KB no total)
- Carregamento rápido
- Uso eficiente de chamadas à API
- Sem rastreamento ou cookies

## Licença

Livre para usar, modificar e distribuir. Use como quiser!

Se encontrar qualquer problema ou tiver sugestões, sinta-se livre para melhorar o código!
