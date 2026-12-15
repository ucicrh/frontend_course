import vuetify from 'eslint-config-vuetify'

export default vuetify({
  root: true,
  env: {
    node: true,
  },
  extends: ['vuetify', './.eslintrc-auto-import.json'],
  rules: {
    'vue/multi-word-component-names': 'off',
  },
})
