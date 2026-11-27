-- SENAI EXPRESS V7: aplicar somente em banco V7, após INSTALAR_BANCO_V7.sql (já inclui estas tabelas).
-- Não execute no banco V3/V6. MySQL 8.0.16+, utf8mb4, InnoDB.
USE senai_express_v7;

CREATE TABLE IF NOT EXISTS recompensas_v7 (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  produto_id BIGINT UNSIGNED NOT NULL,
  custo_pontos INT UNSIGNED NOT NULL,
  estoque_resgates INT UNSIGNED NOT NULL DEFAULT 30,
  ativo BOOLEAN NOT NULL DEFAULT TRUE,
  destaque BOOLEAN NOT NULL DEFAULT FALSE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (produto_id) REFERENCES produtos(id),
  INDEX idx_recompensas_ativas(ativo),
  CHECK (custo_pontos > 0)
);
CREATE TABLE IF NOT EXISTS resgates_v7 (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  recompensa_id BIGINT UNSIGNED NOT NULL,
  codigo VARCHAR(16) NOT NULL UNIQUE,
  custo_pontos INT UNSIGNED NOT NULL,
  status ENUM('solicitado','pronto','entregue','cancelado') NOT NULL DEFAULT 'solicitado',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (recompensa_id) REFERENCES recompensas_v7(id),
  INDEX idx_resgates_cliente(usuario_id,criado_em),
  INDEX idx_resgates_status(status)
);
CREATE TABLE IF NOT EXISTS movimentos_pontos_v7 (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario_id BIGINT UNSIGNED NOT NULL,
  pedido_id BIGINT UNSIGNED NULL UNIQUE,
  resgate_id BIGINT UNSIGNED NULL UNIQUE,
  pontos INT NOT NULL,
  motivo VARCHAR(120) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id),
  FOREIGN KEY (resgate_id) REFERENCES resgates_v7(id),
  INDEX idx_movimentos_cliente(usuario_id,criado_em)
);
CREATE TABLE IF NOT EXISTS cupons_pedidos_v7 (
  pedido_id BIGINT UNSIGNED PRIMARY KEY,
  cupom_id INT NOT NULL,
  desconto DECIMAL(10,2) NOT NULL,
  FOREIGN KEY(pedido_id) REFERENCES pedidos(id),
  FOREIGN KEY(cupom_id) REFERENCES cupons(id)
);
CREATE TABLE IF NOT EXISTS configuracoes_usuario_v7 (
  usuario_id BIGINT UNSIGNED PRIMARY KEY,
  tema ENUM('sistema','claro','escuro') NOT NULL DEFAULT 'sistema',
  sons BOOLEAN NOT NULL DEFAULT TRUE,
  vibracao BOOLEAN NOT NULL DEFAULT TRUE,
  tamanho_texto ENUM('normal','grande') NOT NULL DEFAULT 'normal',
  FOREIGN KEY(usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS metas_v7 (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(100) NOT NULL,
  objetivo_pedidos INT NOT NULL,
  bonus_pontos INT NOT NULL,
  ativo BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS metas_concluidas_v7 (
  usuario_id BIGINT UNSIGNED NOT NULL,
  meta_id INT NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(usuario_id,meta_id),
  FOREIGN KEY(usuario_id) REFERENCES usuarios(id),
  FOREIGN KEY(meta_id) REFERENCES metas_v7(id)
);
INSERT INTO metas_v7(id,titulo,objetivo_pedidos,bonus_pontos) VALUES
(1,'Primeiros 3 pedidos',3,300),(2,'Cliente frequente: 10 pedidos',10,1000)
ON DUPLICATE KEY UPDATE titulo=VALUES(titulo),objetivo_pedidos=VALUES(objetivo_pedidos),bonus_pontos=VALUES(bonus_pontos);

-- Recompensas demonstrativas, valores configuráveis pelo painel administrador.
INSERT INTO recompensas_v7(produto_id,custo_pontos,estoque_resgates,ativo,destaque)
SELECT p.id,7000,40,TRUE,TRUE FROM produtos p WHERE p.nome='Coxinha de frango'
AND NOT EXISTS(SELECT 1 FROM recompensas_v7 r WHERE r.produto_id=p.id);
INSERT INTO recompensas_v7(produto_id,custo_pontos,estoque_resgates,ativo,destaque)
SELECT p.id,5000,40,TRUE,FALSE FROM produtos p WHERE p.nome='Água mineral'
AND NOT EXISTS(SELECT 1 FROM recompensas_v7 r WHERE r.produto_id=p.id);
INSERT INTO recompensas_v7(produto_id,custo_pontos,estoque_resgates,ativo,destaque)
SELECT p.id,20000,15,TRUE,TRUE FROM produtos p WHERE p.nome='Hot dog'
AND NOT EXISTS(SELECT 1 FROM recompensas_v7 r WHERE r.produto_id=p.id);
