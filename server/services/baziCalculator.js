/**
 * 八字排盘计算服务
 * 基于传统命理规则实现
 */

const { Solar, Lunar } = require('lunar-javascript');

// 十天干
const TIAN_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
// 十二地支
const DI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
// 五行
const WU_XING = {
  '甲': '木', '乙': '木',
  '丙': '火', '丁': '火',
  '戊': '土', '己': '土',
  '庚': '金', '辛': '金',
  '壬': '水', '癸': '水',
  '子': '水', '丑': '土',
  '寅': '木', '卯': '木',
  '辰': '土', '巳': '火',
  '午': '火', '未': '土',
  '申': '金', '酉': '金',
  '戌': '土', '亥': '水'
};

// 天干阴阳
const GAN_YIN_YANG = {
  '甲': '阳', '乙': '阴', '丙': '阳', '丁': '阴', '戊': '阳',
  '己': '阴', '庚': '阳', '辛': '阴', '壬': '阳', '癸': '阴'
};

// 地支阴阳
const ZHI_YIN_YANG = {
  '子': '阳', '丑': '阴', '寅': '阳', '卯': '阴', '辰': '阳', '巳': '阴',
  '午': '阳', '未': '阴', '申': '阳', '酉': '阴', '戌': '阳', '亥': '阴'
};

// 十神定义（以日干为我）
const SHI_SHEN_RULES = {
  '同我': ['比肩', '劫财'],  // 同五行
  '生我': ['偏印', '正印'],  // 生我者
  '我生': ['食神', '伤官'],  // 我生者
  '克我': ['七杀', '正官'],  // 克我者
  '我克': ['偏财', '正财']   // 我克者
};

/**
 * 计算十神
 * @param {string} dayGan - 日干
 * @param {string} gan - 要计算的天干
 */
function getShiShen(dayGan, gan) {
  const dayWuXing = WU_XING[dayGan];
  const ganWuXing = WU_XING[gan];
  const dayYinYang = GAN_YIN_YANG[dayGan];
  const ganYinYang = GAN_YIN_YANG[gan];
  
  // 五行相同
  if (dayWuXing === ganWuXing) {
    return dayYinYang === ganYinYang ? '比肩' : '劫财';
  }
  
  // 生我者
  if (shengWo(dayWuXing, ganWuXing)) {
    return dayYinYang === ganYinYang ? '偏印' : '正印';
  }
  
  // 我生者
  if (shengWo(ganWuXing, dayWuXing)) {
    return dayYinYang === ganYinYang ? '食神' : '伤官';
  }
  
  // 克我者
  if (keWo(dayWuXing, ganWuXing)) {
    return dayYinYang === ganYinYang ? '七杀' : '正官';
  }
  
  // 我克者
  if (keWo(ganWuXing, dayWuXing)) {
    return dayYinYang === ganYinYang ? '偏财' : '正财';
  }
  
  return '未知';
}

// 五行相生：木→火→土→金→水→木
function shengWo(wo, other) {
  const sheng = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };
  return sheng[other] === wo;
}

// 五行相克：木→土→水→火→金→木
function keWo(wo, other) {
  const ke = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' };
  return ke[other] === wo;
}

/**
 * 排八字
 * @param {Object} birthInfo - 出生信息
 * @returns {Object} 八字排盘结果
 */
function paiBaZi(birthInfo) {
  const { year, month, day, hour, minute, gender, birthPlace } = birthInfo;
  
  // 使用 lunar-javascript 库进行排盘
  const solar = Solar.fromYmdHms(year, month, day, hour, minute, 0);
  const lunar = solar.getLunar();
  
  // 获取八字
  const baZi = lunar.getBaZi();
  const yearGanZhi = baZi[0]; // 年柱
  const monthGanZhi = baZi[1]; // 月柱
  const dayGanZhi = baZi[2];   // 日柱
  const timeGanZhi = baZi[3];  // 时柱
  
  // 拆分天干地支
  const yearGan = yearGanZhi[0];
  const yearZhi = yearGanZhi[1];
  const monthGan = monthGanZhi[0];
  const monthZhi = monthGanZhi[1];
  const dayGan = dayGanZhi[0];
  const dayZhi = dayGanZhi[1];
  const timeGan = timeGanZhi[0];
  const timeZhi = timeGanZhi[1];
  
  // 计算十神
  const shiShen = {
    year: getShiShen(dayGan, yearGan),
    month: getShiShen(dayGan, monthGan),
    day: '日主',
    time: getShiShen(dayGan, timeGan)
  };
  
  // 计算五行统计
  const wuXingCount = { '木': 0, '火': 0, '土': 0, '金': 0, '水': 0 };
  [yearGan, yearZhi, monthGan, monthZhi, dayGan, dayZhi, timeGan, timeZhi].forEach(char => {
    const wx = WU_XING[char];
    if (wx) wuXingCount[wx]++;
  });
  
  // 获取大运（简化版）
  const daYunList = [];
  
  // 判断顺逆排：阳年男命/阴年女命顺排，阴年男命/阳年女命逆排
  const isYangYear = ['甲', '丙', '戊', '庚', '壬'].includes(yearGan);
  const isMale = gender === 'male';
  const isForward = (isYangYear && isMale) || (!isYangYear && !isMale);
  
  // 起运年龄（简化：固定 3 岁起运）
  const startAge = 3;
  
  // 生成 8 步大运
  for (let i = 0; i < 8; i++) {
    const ganIndex = TIAN_GAN.indexOf(monthGan);
    const zhiIndex = DI_ZHI.indexOf(monthZhi);
    
    let nextGanIndex, nextZhiIndex;
    if (isForward) {
      nextGanIndex = (ganIndex + i + 1) % 10;
      nextZhiIndex = (zhiIndex + i + 1) % 12;
    } else {
      nextGanIndex = (ganIndex - i - 1 + 10) % 10;
      nextZhiIndex = (zhiIndex - i - 1 + 12) % 12;
    }
    
    daYunList.push({
      index: i + 1,
      ganZhi: TIAN_GAN[nextGanIndex] + DI_ZHI[nextZhiIndex],
      startAge: startAge + i * 10,
      endAge: startAge + (i + 1) * 10 - 1
    });
  }
  
  // 获取流年（近 10 年）
  const currentYear = new Date().getFullYear();
  const liuNianList = [];
  for (let i = 0; i < 10; i++) {
    const yearNum = currentYear + i;
    const yearSolar = Solar.fromYmd(yearNum, 1, 1);
    const yearLunar = yearSolar.getLunar();
    liuNianList.push({
      year: yearNum,
      ganZhi: yearLunar.getBaZi()[0] // 流年干支（年柱）
    });
  }
  
  // 判断日主强弱（简化版）
  const dayMasterStrength = analyzeDayMasterStrength(dayGan, wuXingCount);
  
  // 五行分析
  const wuXingAnalysis = analyzeWuXing(wuXingCount);
  
  return {
    solarDate: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`,
    lunarDate: lunar.toString(),
    baZi: {
      year: yearGanZhi,
      month: monthGanZhi,
      day: dayGanZhi,
      time: timeGanZhi
    },
    ganZhiDetail: {
      year: { gan: yearGan, zhi: yearZhi, shiShen: shiShen.year, wuXing: WU_XING[yearGan] + WU_XING[yearZhi] },
      month: { gan: monthGan, zhi: monthZhi, shiShen: shiShen.month, wuXing: WU_XING[monthGan] + WU_XING[monthZhi] },
      day: { gan: dayGan, zhi: dayZhi, shiShen: shiShen.day, wuXing: WU_XING[dayGan] + WU_XING[dayZhi] },
      time: { gan: timeGan, zhi: timeZhi, shiShen: shiShen.time, wuXing: WU_XING[timeGan] + WU_XING[timeZhi] }
    },
    wuXing: wuXingCount,
    wuXingAnalysis,
    dayMaster: {
      gan: dayGan,
      wuXing: WU_XING[dayGan],
      yinYang: GAN_YIN_YANG[dayGan],
      strength: dayMasterStrength
    },
    daYun: daYunList,
    liuNian: liuNianList,
    gender,
    birthPlace
  };
}

/**
 * 分析日主强弱
 */
function analyzeDayMasterStrength(dayGan, wuXingCount) {
  const dayWuXing = WU_XING[dayGan];
  // 同党和异党
  const tongDang = wuXingCount[dayWuXing]; // 同五行
  
  // 生我者
  const shengWoMap = { '木': '水', '火': '木', '土': '火', '金': '土', '水': '金' };
  const shengWoWuXing = shengWoMap[dayWuXing];
  const shengWoCount = wuXingCount[shengWoWuXing];
  
  const totalTongDang = tongDang + shengWoCount;
  
  if (totalTongDang >= 4) {
    return '偏旺';
  } else if (totalTongDang >= 3) {
    return '中和';
  } else if (totalTongDang >= 2) {
    return '偏弱';
  } else {
    return '弱';
  }
}

/**
 * 五行分析
 */
function analyzeWuXing(wuXingCount) {
  const analysis = [];
  const total = 8;
  
  for (const [wx, count] of Object.entries(wuXingCount)) {
    const percentage = (count / total * 100).toFixed(1);
    let status = '平衡';
    if (count === 0) {
      status = '缺失';
    } else if (count >= 3) {
      status = '偏旺';
    } else if (count === 1) {
      status = '偏弱';
    }
    
    analysis.push({
      wuXing: wx,
      count,
      percentage,
      status
    });
  }
  
  return analysis;
}

module.exports = {
  paiBaZi,
  getShiShen,
  TIAN_GAN,
  DI_ZHI,
  WU_XING
};
