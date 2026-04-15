# tauri-game-sample

Tauri + フロントエンド（Vite）で構成した、ゲームアプリ開発用のサンプルプロジェクトです。

## 前提環境

- Node.js（LTS推奨）
- Rust（stable）
- Tauri のビルドに必要な各種依存

## セットアップ

```bash
npm install
```

## 開発起動

```bash
npm run tauri dev
```

## ビルド

```bash
npm run tauri build
```

## 備考

- `src/` にフロントエンド実装
- `src-tauri/` にデスクトップアプリ（Rust）実装
