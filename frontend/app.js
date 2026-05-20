let provider;
let signer;
let contratoToken;
let contratoNFT;
let contratoAtivacao;

const ENDERECO_TOKEN = "0x5117C38ABBBFD74E6deEE562c879C63E4B3ce5F4";
const ENDERECO_NFT = "0x56EdD689795524F2BA334B35dc34b5c2f7E30c35";
const ENDERECO_ATIVACAO = "0x3E946E3a95f198e5269Ccb1F4cEBC914ef3B7C64";

const ABI_TOKEN = ["function balanceOf(address account) view returns (uint256)"];
const ABI_NFT = [
    "function approve(address to, uint256 tokenId) external",
    "function ownerOf(uint256 tokenId) view returns (address)"
];
const ABI_ATIVACAO = [
    "function activateVehicle(uint256 tokenId) external",
    "function deactivateVehicle(uint256 tokenId) external",
    "function activeVehicles(uint256 id) view returns (address owner, uint256 timestamp)"
];

const btnConectar = document.getElementById("btnConectar");
const lblEndereco = document.getElementById("lblEndereco");
const lblSaldo = document.getElementById("lblSaldo");
const btnAcaoStaking = document.getElementById("btnAcaoStaking");
const lblStatusNFT = document.getElementById("lblStatusNFT");

// Elementos novos capturados para as animações
const cardVeiculo = document.getElementById("cardVeiculo");
const cardConta = document.getElementById("cardConta");
const badgeStatusRede = document.getElementById("badgeStatusRede");
const badgeStatusNFT = document.getElementById("badgeStatusNFT");
const bikeIcon = document.getElementById("bikeIcon");
const roadLine = document.getElementById("roadLine");
const speedTrail = document.getElementById("speedTrail");

const VEHICLE_ID = 1;

async function conectarCarteira() {
    if (typeof window.ethereum !== "undefined") {
        try {
            provider = new ethers.BrowserProvider(window.ethereum);
            await provider.send("eth_requestAccounts", []);
            signer = await provider.getSigner();
            const enderecoUsuario = await signer.getAddress();
            
            contratoToken = new ethers.Contract(ENDERECO_TOKEN, ABI_TOKEN, provider);
            contratoNFT = new ethers.Contract(ENDERECO_NFT, ABI_NFT, signer);
            contratoAtivacao = new ethers.Contract(ENDERECO_ATIVACAO, ABI_ATIVACAO, signer);

            atualizarInterfaceAposConexao(enderecoUsuario);
            await carregarDados(enderecoUsuario);

        } catch (error) {
            console.error("Erro ao conectar:", error);
        }
    } else {
        alert("Instale a MetaMask!");
    }
}

async function carregarDados(endereco) {
    try {
        const saldoWei = await contratoToken.balanceOf(endereco);
        lblSaldo.innerText = parseFloat(ethers.formatEther(saldoWei)).toFixed(2);

        const veiculoAtivo = await contratoAtivacao.activeVehicles(VEHICLE_ID);
        
        if (veiculoAtivo.timestamp > 0n) {
            // 🟢 ESTADO ATIVO: ATIVAR TODAS AS ANIMAÇÕES VISUAIS
            badgeStatusNFT.innerText = "Rodando";
            badgeStatusNFT.className = "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-500/10 text-green-400 border border-green-500/20";
            
            // Injeta as classes CSS de animação e cores neon
            cardVeiculo.classList.add("glow-green", "border-green-500/30");
            bikeIcon.classList.add("animate-bike", "text-green-400", "scale-110");
            roadLine.classList.add("animate-road");
            speedTrail.classList.replace("opacity-0", "opacity-100");

            btnAcaoStaking.innerText = "Desativar e Coletar MOVE";
            btnAcaoStaking.className = "w-full bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-extrabold py-3.5 rounded-xl transition-all shadow-lg shadow-red-500/10 cursor-pointer";
        } else {
            // 🔴 ESTADO INATIVO: DESLIGAR AS ANIMAÇÕES (ESTACIONADO)
            badgeStatusNFT.innerText = "Inativo";
            badgeStatusNFT.className = "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-400";
            
            cardVeiculo.classList.remove("glow-green", "border-green-500/30");
            bikeIcon.classList.remove("animate-bike", "text-green-400", "scale-110");
            roadLine.classList.remove("animate-road");
            speedTrail.classList.replace("opacity-100", "opacity-0");

            btnAcaoStaking.innerText = "Ativar Veículo na Cidade";
            btnAcaoStaking.className = "w-full bg-gradient-to-r from-green-400 to-emerald-500 hover:from-green-500 hover:to-emerald-600 text-slate-950 font-extrabold py-3.5 rounded-xl transition-all shadow-lg shadow-green-500/10 cursor-pointer";
        }
    } catch (error) {
        console.error("Erro ao carregar dados:", error);
    }
}

async function gerenciarVeiculo() {
    try {
        const veiculoAtivo = await contratoAtivacao.activeVehicles(VEHICLE_ID);
        const enderecoUsuario = await signer.getAddress();

        if (veiculoAtivo.timestamp === 0n) {
            // Feedback visual imediato de carregamento Web3
            btnAcaoStaking.innerText = "Aguardando Aprovação (MetaMask)...";
            btnAcaoStaking.disabled = true;

            const txApprove = await contratoNFT.approve(ENDERECO_ATIVACAO, VEHICLE_ID);
            await txApprove.wait();

            btnAcaoStaking.innerText = "Transmitindo Ativação para a Cidade...";
            const txActivate = await contratoAtivacao.activateVehicle(VEHICLE_ID);
            await txActivate.wait();

        } else {
            btnAcaoStaking.innerText = "Recolhendo Veículo e Processando Saldo...";
            btnAcaoStaking.disabled = true;

            const txDeactivate = await contratoAtivacao.deactivateVehicle(VEHICLE_ID);
            await txDeactivate.wait();
        }

        btnAcaoStaking.disabled = false;
        await carregarDados(enderecoUsuario);

    } catch (error) {
        console.error("Erro na transação:", error);
        btnAcaoStaking.disabled = false;
        await carregarDados(enderecoUsuario);
    }
}

function atualizarInterfaceAposConexao(endereco) {
    btnConectar.innerText = "Conectado";
    btnConectar.className = "border border-slate-800 bg-slate-950 text-green-400 font-mono text-xs px-4 py-2 rounded-xl";
    lblEndereco.innerText = `${endereco.substring(0, 6)}...${endereco.substring(endereco.length - 4)}`;
    badgeStatusRede.className = "h-2 w-2 rounded-full bg-green-500 shadow-md shadow-green-500/50 animate-pulse";
    cardConta.classList.add("border-slate-700/60");
    btnAcaoStaking.disabled = false;
}

btnConectar.addEventListener("click", conectarCarteira);
btnAcaoStaking.addEventListener("click", gerenciarVeiculo);