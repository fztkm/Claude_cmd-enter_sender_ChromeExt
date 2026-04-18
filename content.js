(function () {
  'use strict';

  /**
   * Claude.ai の送信ボタンを探す
   * UI変更に備えて複数のセレクタを試す
   */
  function findSendButton() {
    const selectors = [
      'button[aria-label="Send message"]',
      'button[aria-label="メッセージを送信"]',
      'button[aria-label="送信"]',
      'fieldset button[type="button"][aria-label*="end"]',
      'button[data-testid="send-button"]'
    ];
    for (const sel of selectors) {
      const btn = document.querySelector(sel);
      if (btn && !btn.disabled) return btn;
    }
    // フォールバック: 入力欄の近くにあるボタンから推測
    const editor = document.querySelector('div[contenteditable="true"]');
    if (editor) {
      const form = editor.closest('form, fieldset, div');
      if (form) {
        const buttons = form.querySelectorAll('button:not([disabled])');
        // 最後のボタンが送信ボタンであることが多い
        if (buttons.length > 0) return buttons[buttons.length - 1];
      }
    }
    return null;
  }

  /**
   * 対象の要素が入力エリア（contenteditable / textarea）か判定
   */
  function isInputArea(el) {
    if (!el) return false;
    if (el.isContentEditable) return true;
    if (el.tagName === 'TEXTAREA') return true;
    return false;
  }

  // 合成イベントを識別するためのフラグ
  let isSyntheticEnter = false;

  /**
   * contenteditable / textarea に改行を挿入
   * ProseMirror には Shift+Enter を再発行して改行させる
   */
  function insertNewline(el) {
    if (el.isContentEditable) {
      // Shift+Enter として再発行 → ProseMirror が改行として処理する
      isSyntheticEnter = true;
      const shiftEnter = new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      });
      el.dispatchEvent(shiftEnter);
      isSyntheticEnter = false;
    } else if (el.tagName === 'TEXTAREA') {
      const start = el.selectionStart;
      const end = el.selectionEnd;
      el.value = el.value.substring(0, start) + '\n' + el.value.substring(end);
      el.selectionStart = el.selectionEnd = start + 1;
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  }

  /**
   * キーイベントをキャプチャフェーズで処理
   * ProseMirror などが受け取る前に介入する
   */
  document.addEventListener(
    'keydown',
    function (event) {
      // --- 自分が発行した合成 Shift+Enter はそのまま通す ---
      if (isSyntheticEnter) return;

      // --- IME変換中は絶対に触らない（日本語入力対応の核） ---
      if (event.isComposing || event.keyCode === 229) {
        return;
      }

      if (event.key !== 'Enter') return;
      if (!isInputArea(event.target)) return;

      // Ctrl / Cmd + Enter -> 送信
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        event.stopImmediatePropagation();
        const btn = findSendButton();
        if (btn) {
          btn.click();
        }
        return;
      }

      // Shift + Enter は既定で改行なのでそのまま通す
      if (event.shiftKey) return;

      // 単独 Enter -> 改行に変換
      event.preventDefault();
      event.stopImmediatePropagation();
      insertNewline(event.target);
    },
    true // capture フェーズ
  );

  // keypress も一応ブロック（古い処理系対応）
  document.addEventListener(
    'keypress',
    function (event) {
      if (isSyntheticEnter) return;
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key !== 'Enter') return;
      if (!isInputArea(event.target)) return;
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      if (event.shiftKey) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true
  );
})();
