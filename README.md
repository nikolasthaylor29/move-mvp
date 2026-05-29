# ⚡ MOVE Protocol — Smart Mobility Ecosystem

O **MOVE Protocol** é um MVP funcional de um ecossistema de infraestrutura econômica descentralizada e gamificada baseado no modelo *Ride-to-Earn (R2E)*. O projeto unifica a tokenização de ativos físicos de micromobilidade (como bicicletas elétricas e trotinetes) com finanças descentralizadas (DeFi) e governança comunitária direta, convertendo atividade física e deslocamentos sustentáveis em tokens de utilidade líquida.

Esta arquitetura full-stack Web3 foi desenvolvida como entrega oficial para a disciplina do **Prof. Bruno Portes** (Fase 2 Avançada — Unidade 1, Capítulo 5).

---

## 🗺️ Arquitetura e Fluxo do Protocolo

O ecossistema opera de forma síncrona através de uma esteira modular de contratos inteligentes na EVM, integrada com oráculos off-chain e gatilhos de reatividade visual no cliente frontend:

1. **Tokenização do Ativo (ERC-721):** O utilizador adquire a propriedade digital de um veículo homologado contendo metadados técnicos imutáveis em rede (`RideVehicleNFT.sol`).
2. **Lockup de Ativação (Staking Engine):** Ao iniciar uma viagem, o NFT é transferido sob custódia para o motor lógico, iniciando o cálculo estocástico de recompensas baseadas em tempo contínuo (`RideActivation.sol`).
3. **Injeção de Oráculo (Chainlink):** No ato de encerramento do trajeto, o contrato consulta síncronamente o feed climático externo, aplicando um multiplicador adaptativo base de risco.
4. **Liquidação Financeira (ERC-20):** O contrato de staking evoca permissão privilegiada para cunhar e distribuir os tokens `$MOVE` diretamente na carteira (`MoveToken.sol`).
5. **Governança Direta (DAO):** Os tokens acumulados atuam como peso político direto para propor e votar em melhorias físicas de ciclovias e pavimentação urbana (`CityMobilityDAO.sol`).

---

## 🛠️ Contratos Inteligentes e Engenharia Web3

Os contratos foram projetados em Solidity `^0.8.24` utilizando a especificação de bytecode **Cancun** e herdando bibliotecas auditadas da **OpenZeppelin**:

* **`MoveToken.sol` (ERC-20):** Moeda utilitária do ecossistema, fracionada em dezoito casas decimais. Possui uma barreira de acesso restrita via modificador `onlyActivation`, impedindo a inflação arbitrária de suprimento.
* **`RideVehicleNFT.sol` (ERC-721):** Mecanismo de cunhagem e validação sequencial com proteção de rastreabilidade contra falsificação de identidade de hardware de terceiros.
* **`RideActivation.sol` (Core Engine):** Núcleo matemático responsável pelas pontes de depósito, guarda e liquidação temporal baseada na equação de recompensa atrelada ao oráculo.
* **`CityMobilityDAO.sol` (Governança):** Motor de governança simplificado baseado no instantâneo de balanço de saldo das carteiras assinantes.

### 🛡️ Práticas de Segurança Implementadas
* **Proteção Contra Reentrância:** Uso do modificador `nonReentrant` para blindagem contra ataques recursivos de reentrada de fundos.
* **Padrão Checks-Effects-Interactions:** Estados e mapeamentos internos de staking são expurgados da memória (`delete`) **antes** de qualquer transferência física de tokens ou ativos.
* **SafeMath Nativo:** Compilação protegida nativamente pelo compilador contra vulnerabilidades de *Integer Overflow* e *Integer Underflow*.

---

## 🌦️ Integração Chainlink Oracle

O protocolo integra-se à rede de oráculos descentralizada da **Chainlink** através da interface padrão `AggregatorV3Interface` para capturar índices de severidade meteorológica fora da blockchain (clima adverso). Fazer trajetos urbanos sob condições difíceis exige maior esforço físico e resiliência, justificando incentivos econômicos superiores.

* 📍 **Feed ID Utilizado (Sepolia):** `0x694AA1769357215DE4FAC081bf1f309aDC325306`
* **Escala de Multiplicadores:** Varia dinamicamente de **1.0x** (Tempo limpo/padrão) até **3.0x** (Tempestades ou condições adversas severas).

---

## 🖥️ Camada Visual e Frontend Reativo

O frontend foi desenvolvido sob uma estrutura ágil utilizando **HTML5 nativo**, **Tailwind CSS** para estilização em modo escuro e **Ethers.js (v6)** para a orquestração asíncrona de nós Web3.

* **Feedback de Estado Criptográfico:** O indicador de conexão realiza a leitura das chaves públicas da extensão **MetaMask**, ativando um pulso visual verde dinâmico de rede ativa.
* **Animações Reativas Orientadas à Blockchain:** No exato milissegundo em que a transação assíncrona de ativação (`activateVehicle`) recebe o recibo de confirmação de mineração da testnet Sepolia, o script cliente altera o DOM injetando as classes CSS `animate-bike` e `animate-road`. Isso inicia uma animação fluida de uma bicicleta em movimento contínuo com rastro neon sob uma esteira de asfalto acelerada.

---

## 🚀 Endereços Oficiais de Implantação (Sepolia Testnet)

Todos os artefatos encontram-se em estado totalmente operacional e verificados na rede pública **Ethereum Sepolia**:

| Nome do Smart Contract | Padrão / Função | Endereço de Contrato na Testnet Sepolia |
| :--- | :--- | :--- |
| **MoveToken** | ERC-20 (Moeda de Recompensa) | `0x5117C38ABBBFD74E6deEE562c879C63E4B3ce5F4` |
| **RideVehicleNFT** | ERC-721 (Identidade do Veículo) | `0x56EdD689795524F2BA334B35dc34b5c2f7E30c35` |
| **RideActivation** | Staking / Core Engine | `0x3E946E3a95f198e5269Ccb1F4cEBC914ef3B7C64` |
| **CityMobilityDAO** | Governança / DAO | `0x2D955047BaB4859DaC728e2E2A6BA004fb800188` |

---

## 📦 Como Instalar e Rodar o Projeto Localmente

### 1. Clonar o Repositório e Instalar Dependências
```bash
git clone [https://github.com/nikolas-dev/move-protocol-u1c5.git](https://github.com/nikolas-dev/move-protocol-u1c5.git)
cd move-protocol-u1c5
npm install
