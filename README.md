# Claude Enter Key Fix

claude.ai でEnterキーによる誤送信を防ぐChrome拡張機能です。
背景：サードパーティのChrome拡張はリスクがあるため、必要な機能だけを実装しました。:smile:

## 動作

入力欄で次のように動作します（他のサイトには影響しません）。

- **Enter（単独）** → 改行を挿入
- **Shift + Enter** → 改行を挿入（既定動作そのまま）
- **Ctrl + Enter / Cmd + Enter** → 送信
- **IME変換中のEnter** → 何もしない（変換確定のみ、誤送信しない）

## インストール手順

Chrome / Edge / Brave など Chromium 系ブラウザで使えます。

1. `claude-enter-fix` フォルダを任意の場所に保存する（後で削除しないこと）。
2. ブラウザで `chrome://extensions` を開く（Edgeなら `edge://extensions`）。
3. 右上の **「デベロッパーモード」** をオンにする。
4. **「パッケージ化されていない拡張機能を読み込む」** をクリック。
5. 保存した `claude-enter-fix` フォルダを選択する。
6. 拡張機能一覧に "Claude Enter Key Fix" が表示されれば完了。
7. すでに claude.ai を開いていたら、ページをリロードする。

## 無効化・削除

- 一時的に止めたい → `chrome://extensions` で拡張のトグルをオフ
- 完全に削除したい → 同画面の「削除」をクリック

## ファイル構成

```
claude-enter-fix/
├── manifest.json   # 拡張機能の定義
├── content.js      # Enterキー動作を書き換えるスクリプト
└── README.md       # このファイル
```

## 仕組み（簡単に）

`content.js` がclaude.ai上でキー入力を**キャプチャフェーズ**で横取りし、ProseMirrorエディタに届く前にEnterの挙動を差し替えます。日本語IMEの変換中は `isComposing` を確認して一切介入しないため、変換確定のEnterで送信されることはありません。

## トラブルシューティング

**Ctrl+Enterで送信されない場合**
claude.ai のUI更新で送信ボタンのセレクタが変わった可能性があります。`content.js` の `findSendButton()` 内のセレクタを、開発者ツールで調べた実際の `aria-label` に合わせて修正してください。

**改行が入らない場合**
`document.execCommand('insertLineBreak')` は将来的に削除される可能性があります。動作しなくなったら Selection API のフォールバックが走るはずですが、もし問題が出たらコードの調整が必要です。
