# Correção de instalação do Expo (19/11/2026)

O arquivo `mobile/package.json` continha `expo-image-picker` na versão inexistente `~18.0.6`.
Agora usa a versão compatível com Expo SDK 58: `~58.0.10` (documentação oficial Expo).

## Quem já extraiu o ZIP anterior

Dentro da pasta `mobile`, rode:

```bat
npm pkg set "dependencies.expo-image-picker=~58.0.10"
npm install
npx expo start --clear
```

Não altere a V6 nem os bancos MySQL para resolver este erro, pois é exclusivamente uma dependência de aplicativo.

## Conferir instalação

No terminal da pasta `mobile`, execute `npx expo-doctor@latest`. Caso identifique incompatibilidades, confira-as antes de fazer correções adicionais.

Esta correção não substitui testes reais de execução do Expo ou de integração com MySQL.
