//  Conversor  de Moedas

// Classe principal que gerencia todas as operações de conversão de criptomoedas
class CryptoVault {
    constructor() {
        // API do CoinGecko - gratuita e sem chave necessária
        this.apiBaseUrl = 'https://api.coingecko.com/api/v3';
        // Cache pra evitar fazer muitas requisições
        this.cache = {};
        this.cacheTimeout = 60000; // 1 minuto
        // Mapeamento das criptos com os IDs que a API usa
        this.cryptoIds = {
            'bitcoin': 'bitcoin',
            'ethereum': 'ethereum',
            'cardano': 'cardano',
            'ripple': 'ripple',
            'solana': 'solana',
            'polkadot': 'polkadot',
            'dogecoin': 'dogecoin',
            'litecoin': 'litecoin',
            'polygon': 'matic-network',
            'chainlink': 'chainlink'
        };

        // Moedas fiduciárias suportadas
        this.currencyCodes = {
            'usd': 'usd',
            'eur': 'eur',
            'gbp': 'gbp',
            'jpy': 'jpy',
            'brl': 'brl',
            'aud': 'aud',
            'cad': 'cad'
        };

        // Símbolos das moedas pra exibir na interface
        this.currencySymbols = {
            'usd': '$',
            'eur': '€',
            'gbp': '£',
            'jpy': '¥',
            'brl': 'R$',
            'aud': 'A$',
            'cad': 'C$'
        };

        this.initializeElements();
        this.attachEventListeners();
        this.log('Sistema inicializado e pronto para operações', 'success');
    }

    // Pega todos os elementos do HTML que vão ser usados
    initializeElements() {
        this.elements = {
            amount: document.getElementById('amount'),
            fromCrypto: document.getElementById('fromCrypto'),
            toCurrency: document.getElementById('toCurrency'),
            swapBtn: document.getElementById('swapBtn'),
            convertBtn: document.getElementById('convertBtn'),
            btnLoading: document.getElementById('btnLoading'), // loader que aparece enquanto faz a requisição
            resultValue: document.getElementById('resultValue'),
            resultCurrency: document.getElementById('resultCurrency'),
            updateTime: document.getElementById('updateTime'),
            detailPrice: document.getElementById('detailPrice'),
            detailChange24: document.getElementById('detailChange24'),
            detailMarketCap: document.getElementById('detailMarketCap'),
            detailVolume: document.getElementById('detailVolume'),
            logContainer: document.getElementById('logContainer') // onde fica o histórico de operações
        };
    }

    // Configura os listeners dos botões e inputs
    attachEventListeners() {
        // Botão converter
        this.elements.convertBtn.addEventListener('click', () => this.performConversion());
        // Botão de trocar as moedas
        this.elements.swapBtn.addEventListener('click', () => this.swapCurrencies());
        // Atalho: apertar Enter no input também converte
        this.elements.amount.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.performConversion();
        });
        // Quando muda a criptomoeda, atualiza os dados da mesma
        this.elements.fromCrypto.addEventListener('change', () => this.updateDetails());
    }

    // Registra mensagens com timestamp - tipo: info, success, warning, error
    log(message, type = 'info') {
        const timestamp = new Date().toLocaleTimeString('pt-BR');
        const entry = document.createElement('div');
        entry.className = `log-entry entry-${type}`; // define a classe pro estilo
        entry.textContent = `[${timestamp}] ${message}`;
        this.elements.logContainer.appendChild(entry);
        // Scroll automático pra ver a última mensagem
        this.elements.logContainer.scrollTop = this.elements.logContainer.scrollHeight;

        // Também loga no console com cores bonitas
        console.log(`%c[${type.toUpperCase()}]%c ${message}`,
            `color: ${this.getColorForType(type)}; font-weight: bold;`,
            'color: #e0e6ff;');
    }

    getColorForType(type) {
        const colors = {
            'info': '#00d4ff',
            'success': '#00ff88',
            'warning': '#ffaa00',
            'error': '#ff0055'
        };
        return colors[type] || colors['info'];
    }

    // Troca as moedas de posição (o que tá em "de" vai pra "para" e vice-versa)
    swapCurrencies() {
        const temp = this.elements.fromCrypto.value;
        this.elements.fromCrypto.value = this.elements.toCurrency.value;
        this.elements.toCurrency.value = temp;
        this.log('Moedas invertidas com sucesso', 'success');
        this.updateDetails();
    }

    // Realiza a conversão entre cripto e moeda fiduciária
    async performConversion() {
        const amount = parseFloat(this.elements.amount.value);

        // Valida se o valor é um número válido
        if (isNaN(amount) || amount < 0) {
            this.log('Valor inválido inserido no sistema', 'warning');
            this.elements.resultValue.textContent = '0.00';
            return;
        }

        this.setLoadingState(true);
        this.log('Processando conversão...', 'info');

        try {
            const fromCrypto = this.elements.fromCrypto.value;
            const toCurrency = this.elements.toCurrency.value;

            // Busca a taxa de câmbio (usa cache se disponível)
            const rate = await this.getExchangeRate(fromCrypto, toCurrency);
            const result = (amount * rate).toFixed(2);

            // Atualiza os resultados na tela
            this.elements.resultValue.textContent = this.formatNumber(result);
            // Pega o símbolo da moeda do dropdown
            this.elements.resultCurrency.textContent = this.elements.toCurrency.options[this.elements.toCurrency.selectedIndex].text.split('(')[1].replace(')', '');

            this.updateTimestamp();
            this.log(`Conversão bem-sucedida: ${amount} ${this.getCryptoName(fromCrypto)} = ${result} ${toCurrency.toUpperCase()}`, 'success');
        } catch (error) {
            this.log(`Erro na conversão: ${error.message}`, 'error');
            this.elements.resultValue.textContent = 'ERRO';
        } finally {
            this.setLoadingState(false);
        }
    }

    // Obtém a taxa de conversão entre uma cripto e moeda
    // Se estiver em cache e não expirou, usa o cache pra economizar requisições
    async getExchangeRate(crypto, currency) {
        const cacheKey = `${crypto}-${currency}`;
        const now = Date.now();

        // Verifica se tem no cache e se ainda é válido (menos de 1 min)
        if (this.cache[cacheKey] && (now - this.cache[cacheKey].timestamp < this.cacheTimeout)) {
            return this.cache[cacheKey].rate;
        }

        try {
            const cryptoId = this.cryptoIds[crypto];
            const currencyCode = this.currencyCodes[currency];

            // Valida se a cripto e moeda estão mapeadas
            if (!cryptoId || !currencyCode) {
                throw new Error('Criptomoeda ou moeda não suportada');
            }

            // Faz a requisição na API do CoinGecko
            const url = `${this.apiBaseUrl}/simple/price?ids=${cryptoId}&vs_currencies=${currencyCode}`;
            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(`Erro na API: ${response.status}`);
            }

            const data = await response.json();
            const rate = data[cryptoId][currencyCode];

            // Guarda no cache pra próximas vezes
            this.cache[cacheKey] = {
                rate: rate,
                timestamp: now
            };

            return rate;
        } catch (error) {
            throw new Error(`Falha ao obter taxa: ${error.message}`);
        }
    }

    // Busca e atualiza os dados detalhados da criptomoeda selecionada
    async updateDetails() {
        const crypto = this.elements.fromCrypto.value;

        try {
            const cryptoId = this.cryptoIds[crypto];
            // Endpoint que retorna dados mais completos (preço atual, mudança de 24h, market cap, etc)
            const url = `${this.apiBaseUrl}/simple/data?ids=${cryptoId}&order=market_cap_desc&per_page=1&page=1&sparkline=false&locale=pt`;

            const response = await fetch(url);
            const data = await response.json();
            const cryptoData = data[cryptoId];

            if (cryptoData) {
                // Preço atual em dólares
                this.elements.detailPrice.textContent = `$${this.formatNumber(cryptoData.market_data.current_price.usd)}`;

                // Variação de preço nas últimas 24h
                const change = cryptoData.market_data.price_change_percentage_24h;
                const changeElement = this.elements.detailChange24;
                changeElement.textContent = `${change ? change.toFixed(2) : '--'}%`;
                // Coloca classe CSS pra deixar verde (positive) ou vermelho (negative)
                changeElement.classList.remove('positive', 'negative');
                changeElement.classList.add(change > 0 ? 'positive' : 'negative');

                // Valor total de mercado
                const marketCap = cryptoData.market_data.market_cap.usd;
                this.elements.detailMarketCap.textContent = `$${this.formatCompactNumber(marketCap)}`;

                // Volume de transações em 24h
                const volume = cryptoData.market_data.total_volume.usd;
                this.elements.detailVolume.textContent = `$${this.formatCompactNumber(volume)}`;
            }
        } catch (error) {
            this.log(`Erro ao atualizar detalhes: ${error.message}`, 'warning');
        }
    }

    // Retorna o símbolo da criptomoeda (ex: bitcoin -> BTC)
    getCryptoName(value) {
        const names = {
            'bitcoin': 'BTC',
            'ethereum': 'ETH',
            'cardano': 'ADA',
            'ripple': 'XRP',
            'solana': 'SOL',
            'polkadot': 'DOT',
            'dogecoin': 'DOGE',
            'litecoin': 'LTC',
            'polygon': 'MATIC',
            'chainlink': 'LINK'
        };
        return names[value] || value;
    }

    // Formata número pro padrão brasileiro (virgula como separador decimal)
    formatNumber(num) {
        return parseFloat(num).toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // Formata números grandes em notação compacta (1B, 1M, 1K, etc)
    // Usado pro market cap e volume
    formatCompactNumber(num) {
        if (num >= 1e9) return (num / 1e9).toFixed(2) + 'B'; // bilhões
        if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M'; // milhões
        if (num >= 1e3) return (num / 1e3).toFixed(2) + 'K'; // milhares
        return num.toFixed(2);
    }

    // Atualiza o horário da última conversão realizada
    updateTimestamp() {
        const now = new Date();
        this.elements.updateTime.textContent = now.toLocaleTimeString('pt-BR');
    }

    // Ativa/desativa o estado de carregamento (mostra loader e desabilita botão)
    setLoadingState(isLoading) {
        this.elements.convertBtn.disabled = isLoading;
        this.elements.btnLoading.style.display = isLoading ? 'inline-block' : 'none';
        this.elements.convertBtn.style.opacity = isLoading ? '0.8' : '1'; // diminui opacidade enquanto carrega
    }
}

// Inicializa a aplicação quando o DOM estiver completamente carregado
document.addEventListener('DOMContentLoaded', () => {
    // Cria instância da classe principal
    window.cryptoVault = new CryptoVault();

    // Executa conversão inicial automaticamente depois de 500ms
    // (espera um pouco pra garantir que tudo tá carregado)
    setTimeout(() => {
        window.cryptoVault.performConversion();
        window.cryptoVault.updateDetails();
    }, 500);

    // Atualiza os detalhes da cripto (price, market cap, etc) a cada 2 minutos
    // sem precisar converter de novo
    setInterval(() => {
        window.cryptoVault.updateDetails();
    }, 120000);
});
