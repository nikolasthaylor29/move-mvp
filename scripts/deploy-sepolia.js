const hre = require("hardhat");

async function main() {
  console.log("==================================================");
  console.log("🚀 INICIANDO DEPLOY REAL NA TESTNET SEPOLIA (RIDE-TO-EARN)");
  console.log("==================================================\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log(`📡 Implantando contratos com a conta: ${deployer.address}`);
  
  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log(`💰 Saldo da conta: ${hre.ethers.formatEther(balance)} ETH\n`);

  // 1. Deploy do Token ERC-20 (Atualizado para MoveToken)
  console.log("🪙 Implantando MoveToken ($MOVE)...");
  const MoveToken = await hre.ethers.getContractFactory("MoveToken");
  const token = await MoveToken.deploy();
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log(`   -> MoveToken implantado em: ${tokenAddress}\n`);

  // 2. Deploy do NFT ERC-721 (Atualizado para RideVehicleNFT)
  console.log("🖼️  Implantando RideVehicleNFT (RIDEV)...");
  const RideVehicleNFT = await hre.ethers.getContractFactory("RideVehicleNFT");
  const nft = await RideVehicleNFT.deploy();
  await nft.waitForDeployment();
  const nftAddress = await nft.getAddress();
  console.log(`   -> RideVehicleNFT implantado em: ${nftAddress}\n`);

  // Endereço oficial do Price Feed ETH/USD da Chainlink na Testnet Sepolia (Nosso indexador climático/financeiro)
  const CHAINLINK_FEED_SEPOLIA = "0x694AA1769357215DE4FAC081bf1f309aDC325306";

  // 3. Deploy do Contrato de Ativação/Staking (Atualizado para RideActivation)
  console.log("🥩 Implantando RideActivation conectado à Chainlink...");
  const RideActivation = await hre.ethers.getContractFactory("RideActivation");
  const activation = await RideActivation.deploy(nftAddress, tokenAddress, CHAINLINK_FEED_SEPOLIA);
  await activation.waitForDeployment();
  const activationAddress = await activation.getAddress();
  console.log(`   -> RideActivation implantado em: ${activationAddress}\n`);

  // 4. Deploy da DAO de Governança Urbana (Atualizado para CityMobilityDAO)
  console.log("🏛️  Implantando CityMobilityDAO...");
  const CityMobilityDAO = await hre.ethers.getContractFactory("CityMobilityDAO");
  const dao = await CityMobilityDAO.deploy(tokenAddress);
  await dao.waitForDeployment();
  const daoAddress = await dao.getAddress();
  console.log(`   -> CityMobilityDAO implantada em: ${daoAddress}\n`);

  // 5. Configuração de Vinculação: Autorizar o contrato de ativação a emitir os tokens MOVE
  console.log("⚙️  Configurando permissões do ecossistema...");
  const txPermissao = await token.setActivationContract(activationAddress);
  await txPermissao.wait();
  console.log("   -> Contrato de Ativação devidamente autorizado!");

  console.log("\n==================================================");
  console.log("🎉 DEPLOY CONCLUÍDO COM SUCESSO!");
  console.log("==================================================");
  console.log(`📋 Guarde estes novos endereços para o seu frontend (app.js):`);
  console.log(`   - MoveToken:      ${tokenAddress}`);
  console.log(`   - RideVehicleNFT: ${nftAddress}`);
  console.log(`   - RideActivation: ${activationAddress}`);
  console.log(`   - CityMobilityDAO:${daoAddress}`);
  console.log("==================================================");
}

main().catch((error) => {
  console.error("❌ Erro durante o deploy:", error);
  process.exit(1);
});