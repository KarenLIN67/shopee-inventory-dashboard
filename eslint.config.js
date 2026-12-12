import vuetify from 'eslint-config-vuetify'
import eslintConfigPrettier from 'eslint-config-prettier/flat'

export default vuetify(
  {
    ts: false,
    stylistic: false, // 關閉內建風格檢查，完全交給 Prettier 處理
  },
  eslintConfigPrettier, // 必須放在最後面以覆蓋所有排版衝突規則
)