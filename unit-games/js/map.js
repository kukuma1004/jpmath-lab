// 배우기 단원 → 게임. 미적분Ⅰ과 기하는 파일 이름, 대수와 확률과 통계는 주소의 단원 이름으로 찾는다.
// 여기에 없는 단원(공간에서의 위치 관계, 수학적 귀납법)은 원래 게임을 그대로 둔다.
export const FILES = {
  미적분1_극한: 'skewer.one_side', 미적분1_함수의극한값: 'skewer.limit', 미적분1_로피탈정리: 'skewer.hospital', 미적분1_연속: 'ridge.continuity', 미적분1_최대최소정리: 'ridge.highest', 미적분1_사잇값정리: 'cut.middle',
  미적분1_미분계수계산: 'skewer.slope_at', 미적분1_미분가능성: 'ridge.smooth', 미적분1_도함수와미분법: 'skewer.derive', 미적분1_곱의미분법: 'skewer.product', 미적분1_접선의방정식: 'cut.tangent', 미적분1_평균값정리: 'cut.mean',
  미적분1_함수의증가감소: 'ridge.grow', 미적분1_극대극소: 'ridge.extreme', 미적분1_삼차함수그래프: 'ridge.cubic', 미적분1_사차함수그래프: 'ridge.quartic', 미적분1_방정식실근개수: 'ridge.roots', 미적분1_속도가속도: 'ridge.motion',
  미적분1_롤러코스터: 'cut.coaster', 미적분1_삼차이차비율관계: 'cut.ratio', 미적분1_부정적분: 'skewer.whole', 미적분1_정적분: 'cut.definite_integral', 미적분1_정적분넓이: 'cut.between', 미적분1_정적분정의함수: 'ridge.integral_function', 미적분1_속도이동거리: 'cut.distance',
  기하_포물선: 'cut.parabola', 기하_타원: 'cut.ellipse', 기하_쌍곡선: 'cut.hyperbola', 기하_이차곡선의접선: 'cut.conic_tangent', 기하_벡터와연산: 'skewer.vector', 기하_위치벡터와성분: 'skewer.place', 기하_벡터의내적: 'skewer.dot', 기하_벡터로표현한직선: 'cut.vector_line', 기하_벡터로표현한평면과구: 'skewer.plane',
  기하_삼수선정리: 'cut.three_perp', 기하_정사영: 'cut.shadow', 기하_공간좌표와내분점: 'cut.internal', 기하_구의방정식: 'cut.sphere',
};
export const TOPICS = {
  대수: { exponent: 'skewer.exponent', logarithm: 'skewer.logarithm', exponential: 'cut.exp_graph', log_function: 'cut.log_graph', angle: 'cut.angle', trig: 'skewer.unit_circle', trig_graph: 'ridge.trig_graph', cosine_law: 'cut.triangle', arithmetic: 'skewer.arith', geometric: 'skewer.geo', series: 'skewer.sums' },
  확률과통계: { permutation: 'skewer.permute', combination: 'skewer.choose', repetition: 'skewer.repeat', probability: 'skewer.add_p', conditional: 'skewer.given', independence: 'skewer.mul_p', binomial: 'skewer.binomial', normal: 'cut.normal', sample_mean: 'cut.sample_mean', confidence: 'cut.interval' },
};
// 단원 카드에 쓰는 이름과 한 줄 방법
export const GAME = { cut: ['딱 잘라', '계산한 자리에 칼을 놓고 자르기'], ridge: ['안개 능선', '계산한 자리에서 때맞춰 누르기'], skewer: ['꼬치 한 줄', '이웃한 재료를 한 줄로 꿰기'] };
