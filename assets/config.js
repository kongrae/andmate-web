// 클라우드(출시) 서버 연결 값. scripts/prod/deploy-web.sh가 올릴 때 web/assets/config.js 대신 넣는다.
// publishable 키만 넣는다(웹에 보여도 되는 키, 지키는 일은 표마다 건 규칙 RLS가 한다). secret·service_role 키는 넣지 않는다.
window.ANDMATE_CONFIG = {
  supabaseUrl: 'https://ywktzimsndhbwxakyhva.supabase.co',
  supabaseKey: 'sb_publishable_dEDAFEbgD_Gtp_Cx4JU62A_6SJcl7oi',
};
