const hre = require("hardhat");

async function main() {
  console.log("==================================================");
  console.log("🚀 INICIANDO SIMULAÇÃO DO ECOSSISTEMA WEB3");
  console.log("==================================================\n");

  // 1. Capturar as contas locais (Simulando o deployer e o usuário final)
  const [deployer, usuario] = await hre.ethers.getSigners();
  console.log(`👤 Deployer do Protocolo: ${deployer.address}`);
  console.log(`👤 Usuário da Aplicação: ${usuario.address}\n`);

  // ==========================================
  // DEPLOY LOCAL DOS CONTRATOS
  // ==========================================
  console.log("📡 Fazendo deploy dos contratos locais para o teste...");

  // Deploy do Token ERC-20
  const GreenToken = await hre.ethers.getContractFactory("GreenToken");
  const token = await GreenToken.deploy();
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log(`🪙 GreenToken implantado em: ${tokenAddress}`);

  // Deploy do NFT ERC-721
  const GreenNFT = await hre.ethers.getContractFactory("GreenNFT");
  const nft = await GreenNFT.deploy();
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log(`🖼️  GreenNFT implantado em: ${nftAddress}`);

  // Deploy do Oráculo Chainlink Simulado (Mock) para evitar o erro de dados ausentes localmente
  console.log("🔮 Implantando Oráculo Chainlink Simulado (Mock)...");
  const MockPriceFeed = await hre.ethers.getContractFactory("MockPriceFeed");
  const mockOracle = await MockPriceFeed.deploy();
  await mockOracle.waitForDeployment();
  const mockOracleAddress = await mockOracle.getAddress();
  console.log(`🔮 Oráculo Simulado implantado em: ${mockOracleAddress}`);

  // Deploy do Contrato de Staking (Passando o endereço do Oráculo Simulado)
  const GreenStaking = await hre.ethers.getContractFactory("GreenStaking");
  const staking = await GreenStaking.deploy(nftAddress, tokenAddress, mockOracleAddress);
  await staking.waitForDeployment();
  const stakingAddress = await staking.getAddress();
  console.log(`🥩 GreenStaking implantado em: ${stakingAddress}`);

  // Deploy da DAO de Governança
  const GreenDAO = await hre.ethers.getContractFactory("GreenDAO");
  const dao = await GreenDAO.deploy(tokenAddress);
  await dao.waitForDeployment();
  const daoAddress = await dao.getAddress();
  console.log(`🏛️  GreenDAO implantada em: ${daoAddress}\n`);

  // Configuração essencial: Dar permissão para o Staking emitir (mint) os tokens
  await token.setStakingContract(stakingAddress);
  console.log("⚙️  Permissão de emissão configurada: Staking autorizado a gerar $GREEN.\n");

  console.log("--------------------------------------------------");
  console.log("🔄 EXECUTANDO ETAPAS DO ENUNCIADO (ETHERS.JS)");
  console.log("--------------------------------------------------\n");

  // ==========================================
  // ETAPA 5A: MINT DE NFT
  // ==========================================
  console.log("🖼️  [Etapa 5a] Executando Mint de NFT para o Usuário...");
  const txMint = await nft.mintAsset(usuario.address);
  await txMint.wait();
  
  const tokenID = 1;
  console.log(`✅ NFT ID #${tokenID} gerado com sucesso para ${usuario.address}!`);
  console.log(`Dono atual verificado no contrato: ${await nft.ownerOf(tokenID)}\n`);

  // ==========================================
  // ETAPA 5B: STAKE DE TOKENS / NFT
  // ==========================================
  console.log("🥩 [Etapa 5b] Executando processo de Staking...");
  
  // Conectar o contrato do NFT com a carteira do usuário para dar o "Approve"
  const nftDoUsuario = nft.connect(usuario);
  console.log("✍️  Usuário assinando aprovação para o Staking gerenciar seu NFT...");
  const txApprove = await nftDoUsuario.approve(stakingAddress, tokenID);
  await txApprove.wait();

  // Conectar o Staking com a carteira do usuário para depositar o NFT
  const stakingDoUsuario = staking.connect(usuario);
  console.log("📥 Enviando NFT para o contrato de Staking...");
  const txStake = await stakingDoUsuario.stake(tokenID);
  await txStake.wait();
  console.log("✅ NFT retido com sucesso no cofre de Staking!");
  console.log(`Novo guardião do NFT: ${await nft.ownerOf(tokenID)} (Endereço do Staking)\n`);

  // Simulação de passagem de tempo (Avançar 1 dia na Blockchain local do Hardhat)
  console.log("⏳ Simulando passagem de tempo de 1 dia para acumular rendimentos...");
  await hre.network.provider.send("evm_increaseTime", [86400]); // 86400 segundos = 24 horas
  await hre.network.provider.send("evm_mine"); // Mina um bloco novo para atualizar o timestamp do bloco

  // ==========================================
  // RETIRADA DO STAKE E ACÚMULO DE BALANÇO ERC-20
  // ==========================================
  console.log("📤 Retirando NFT do Staking e coletando tokens $GREEN...");
  const txWithdraw = await stakingDoUsuario.withdraw(tokenID);
  await txWithdraw.wait();

  const saldoTokens = await token.balanceOf(usuario.address);
  console.log(`✅ NFT devolvido ao usuário.`);
  console.log(`💰 Saldo de recompensas em tokens $GREEN gerados para o usuário: ${hre.ethers.formatEther(saldoTokens)} GREEN\n`);

  // ==========================================
  // ETAPA 5C: VOTAÇÃO NA DAO
  // ==========================================
  console.log("🏛️  [Etapa 5c] Iniciando fluxo de Governança (DAO)...");
  
  // Criar uma proposta na DAO (Apenas o deployer cria)
  console.log("📝 Criando Proposta #0: 'Financiar reflorestamento na Amazônia Sul'...");
  const txProposta = await dao.createProposal("Financiar reflorestamento na Amazônia Sul", 3600); // 1 hora de duração
  await txProposta.wait();

  // O usuário usa o saldo de tokens que ganhou no staking para votar a favor da proposta
  const daoDoUsuario = dao.connect(usuario);
  console.log(`✍️  Usuário votando SIM na Proposta #0 com peso de ${hre.ethers.formatEther(saldoTokens)} votos...`);
  const txVoto = await daoDoUsuario.vote(0, true); // 0 = ID da proposta, true = Voto Sim
  await txVoto.wait();

  // Verificar resultado do voto
  const propostaStatus = await dao.proposals(0);
  console.log(`\n📊 Status Final da Proposta #0:`);
  console.log(`   - Descrição: ${propostaStatus.description}`);
  console.log(`   - Votos a Favor (Up): ${hre.ethers.formatEther(propostaStatus.votesUp)}`);
  console.log(`   - Votos Contra (Down): ${hre.ethers.formatEther(propostaStatus.votesDown)}`);
  console.log("\n==================================================");
  console.log("🎉 SIMULAÇÃO INTEGRADA CONCLUÍDA COM SUCESSO!");
  console.log("==================================================");
}

main().catch((error) => {
  console.error("❌ Erro durante a execução do script:", error);
  process.exit(1);
});