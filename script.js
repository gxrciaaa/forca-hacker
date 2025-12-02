document.addEventListener('DOMContentLoaded', () => {
    // --- Variáveis Globais ---
    const PALAVRAS = ["CRIPTOGRAFIA", "FIREWALL", "PROTOCOLO", "SEGURANCA", "ALGORITMO", "MALWARE"];
    const MAX_TENTATIVAS = 6;
    
    let palavraSecreta = "";
    let letrasAcertadas = new Set();
    let letrasErradas = new Set();
    let tentativasRestantes = MAX_TENTATIVAS;
    let jogoAtivo = true;

    // --- Elementos do DOM ---
    const passwordDisplay = document.getElementById('password-display');
    const attemptsLog = document.getElementById('attempts-log');
    const remainingAttempts = document.getElementById('remaining-attempts');
    const guessedLetters = document.getElementById('guessed-letters');
    const guessInput = document.getElementById('guess-input');
    const guessButton = document.getElementById('guess-button');
    const gameMessage = document.getElementById('game-message');

    // --- Funções de Inicialização e Lógica ---

    function iniciarJogo() {
        // 1. Resetar variáveis
        palavraSecreta = PALAVRAS[Math.floor(Math.random() * PALAVRAS.length)];
        letrasAcertadas = new Set();
        letrasErradas = new Set();
        tentativasRestantes = MAX_TENTATIVAS;
        jogoAtivo = true;
        
        // 2. Limpar o display
        gameMessage.innerHTML = "";
        gameMessage.className = "game-message";
        guessInput.value = "";
        guessInput.disabled = false;
        guessButton.disabled = false;
        
        // 3. Atualizar a interface
        atualizarInterface();
        renderizarLogTentativas(letrasErradas.size);

        console.log(`Palavra Secreta: ${palavraSecreta}`); // Apenas para teste
    }

    function atualizarInterface() {
        // Atualiza a Senha Oculta
        let display = "";
        for (const letra of palavraSecreta) {
            if (letrasAcertadas.has(letra)) {
                display += letra;
            } else {
                display += "_";
            }
            display += " ";
        }
        passwordDisplay.innerHTML = display;

        // Atualiza Tentativas e Letras Erradas
        remainingAttempts.textContent = `>> TENTATIVAS RESTANTES: ${tentativasRestantes}`;
        
        // Estiliza as letras erradas
        let errosHtml = Array.from(letrasErradas).map(letra => `<span class="error-char">${letra}</span>`).join(', ');
        guessedLetters.innerHTML = `>> CHAVES USADAS (ERROS): ${errosHtml}`;
    }

    function renderizarLogTentativas(erros) {
        let logHtml = `<div class="log-title">LOG DE TENTATIVAS DE CHAVE (Máximo ${MAX_TENTATIVAS}):</div>`;
        
        for (let i = 0; i < MAX_TENTATIVAS; i++) {
            if (i < erros) {
                // Tentativa falha (vermelho)
                logHtml += `<div class="log-line log-error">[ERRO #${i+1}] ACESSO NEGADO - CHAVE INVÁLIDA</div>`;
            } else {
                // Tentativa pendente (ciano/verde)
                logHtml += `<div class="log-line">[STATUS #${i+1}] CHAVE PENDENTE...</div>`;
            }
        }
        attemptsLog.innerHTML = logHtml;
    }

    function processarPalpite() {
        if (!jogoAtivo) return;

        let palpite = guessInput.value.toUpperCase();
        guessInput.value = ""; // Limpa o input
        
        // Validação básica
        if (!palpite || palpite.length !== 1 || !/^[A-Z]$/.test(palpite)) {
            alert("ERRO: Entrada inválida. Digite apenas uma letra (CHAVE).");
            return;
        }

        // Verifica se a letra já foi usada
        if (letrasAcertadas.has(palpite) || letrasErradas.has(palpite)) {
            alert(`AVISO: A chave '${palpite}' já foi processada. Tente outra.`);
            return;
        }

        // Lógica da Forca
        if (palavraSecreta.includes(palpite)) {
            letrasAcertadas.add(palpite);
            document.querySelector('header h1').textContent = `>> SUCESSO: CHAVE '${palpite}' ENCONTRADA. SINCRONIZANDO...`;
        } else {
            letrasErradas.add(palpite);
            tentativasRestantes--;
            document.querySelector('header h1').textContent = `>> FALHA: CHAVE '${palpite}' INCORRETA. REDUZINDO TENTATIVAS...`;
            renderizarLogTentativas(letrasErradas.size);
        }

        setTimeout(atualizarInterface, 500); // Pequeno atraso para "processar"
        checarFimDeJogo();
    }

    function checarFimDeJogo() {
        // Condição de vitória
        if (Array.from(palavraSecreta).every(letra => letrasAcertadas.has(letra))) {
            jogoAtivo = false;
            gameMessage.innerHTML = `*** CÓDIGO DECIFRADO! ACESSO CONCEDIDO! *** <br> A SENHA ERA: ${palavraSecreta}`;
            gameMessage.classList.add('win');
            finalizarJogo();
            return;
        }

        // Condição de derrota
        if (tentativasRestantes <= 0) {
            jogoAtivo = false;
            gameMessage.innerHTML = `*** FALHA NA DECODIFICAÇÃO! ACESSO NEGADO! *** <br> O CÓDIGO ERA: ${palavraSecreta}`;
            gameMessage.classList.add('lose');
            finalizarJogo();
            return;
        }
    }

    function finalizarJogo() {
        guessInput.disabled = true;
        guessButton.disabled = true;
        
        // Adiciona um botão para reiniciar
        const restartButton = document.createElement('button');
        restartButton.textContent = "REINICIAR DESAFIO";
        restartButton.id = "restart-button";
        restartButton.onclick = iniciarJogo;
        gameMessage.appendChild(restartButton);
    }

    // --- Event Listeners ---
    guessButton.addEventListener('click', processarPalpite);
    
    // Permite apertar Enter para processar o palpite
    guessInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault(); // Evita submeter formulário se houver
            processarPalpite();
        }
    });

    // Inicia o jogo quando a página carrega
    iniciarJogo();
});