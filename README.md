# MyBookReader

一個現代優雅的電子書閱讀器，支援 EPUB、PDF 等格式，完全離線使用。

## 特色

- 📚 支援多種格式：EPUB, PDF, MOBI, TXT, FB2
- 🎨 四種閱讀主題：日間、夜間、晨曦、暮光
- 🔖 書籤與筆記功能
- 🎧 TTS 文字轉語音朗讀
- 📱 雙平台支援：iOS & Android
- 🌙 完全離線使用

## 技術堆疊

- **框架**: Expo (React Native)
- **語言**: TypeScript
- **狀態管理**: Zustand
- **儲存**: MMKV + AsyncStorage

## 專案結構

```
├── app/              # 頁面 (expo-router)
├── src/
│   ├── components/   # UI 元件
│   ├── screens/     # 畫面
│   ├── stores/      # 狀態管理
│   ├── services/    # 業務邏輯
│   ├── hooks/      # 自訂 Hooks
│   ├── utils/       # 工具函式
│   ├── types/       # TypeScript 類型
│   └── constants/   # 常數
└── assets/          # 靜態資源
```

## 開發

```bash
# 安裝依賴
npm install

# 啟動開發伺服器
npx expo start

# 運行 iOS
npx expo run:ios

# 運行 Android
npx expo run:android
```

## 規格文檔

詳細的功能和 UI 規格請參考 [SPEC.md](./SPEC.md)
