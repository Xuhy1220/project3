// 档案数据可视化大屏系统 - Mock 数据模块

// 生成随机整数
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// 生成随机小数
const randomFloat = (min, max, decimals = 2) => {
  const value = Math.random() * (max - min) + min;
  return parseFloat(value.toFixed(decimals));
};

// 生成随机日期
const randomDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// 生成随机颜色
const randomColor = () => {
  const colors = [
    '#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de',
    '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc', '#515a6e'
  ];
  return colors[randomInt(0, colors.length - 1)];
};

// 核心指标数据
export const getMetricData = () => {
  return {
    totalRecords: randomInt(150000, 250000),
    digitizationRate: randomFloat(65, 85, 2),
    yearlyGrowthRate: randomFloat(12, 25, 2),
    totalAccesses: randomInt(80000, 150000),
    lastUpdateTime: new Date().toLocaleString()
  };
};

// 档案分类数据
export const getCategoryData = () => {
  const categories = [
    '文书档案', '科技档案', '会计档案', '基建档案', '声像档案',
    '实物档案', '电子档案', '专业档案'
  ];

  const data = categories.map(name => {
    const count = randomInt(5000, 40000);
    return {
      name,
      count,
      percentage: 0, // 会在后续计算
      color: randomColor()
    };
  });

  // 计算总数量和百分比
  const total = data.reduce((sum, item) => sum + item.count, 0);
  data.forEach(item => {
    item.percentage = parseFloat(((item.count / total) * 100).toFixed(2));
  });

  return data;
};

// 年度趋势数据
export const getYearlyTrendData = (years = 5) => {
  const currentYear = new Date().getFullYear();
  const data = [];

  let baseRecords = randomInt(80000, 120000);
  let baseDigitized = Math.floor(baseRecords * randomFloat(0.4, 0.6));
  let baseAccesses = randomInt(30000, 60000);

  for (let i = years - 1; i >= 0; i--) {
    const year = currentYear - i;
    const records = baseRecords + randomInt(-5000, 15000);
    const digitized = Math.floor(records * randomFloat(0.5, 0.85));
    const accesses = baseAccesses + randomInt(-8000, 20000);

    data.push({
      year: year.toString(),
      totalRecords: records,
      digitizedRecords: digitized,
      accessCount: accesses
    });

    baseRecords = records;
    baseDigitized = digitized;
    baseAccesses = accesses;
  }

  return data;
};

// 区域分布数据
export const getRegionData = () => {
  const regions = [
    { name: '北京', coordinates: [116.4074, 39.9042] },
    { name: '上海', coordinates: [121.4737, 31.2304] },
    { name: '广州', coordinates: [113.2644, 23.1291] },
    { name: '深圳', coordinates: [114.0579, 22.5431] },
    { name: '杭州', coordinates: [120.1551, 30.2741] },
    { name: '南京', coordinates: [118.7969, 32.0603] },
    { name: '成都', coordinates: [104.0668, 30.5728] },
    { name: '重庆', coordinates: [106.5516, 29.5630] },
    { name: '武汉', coordinates: [114.3055, 30.5931] },
    { name: '西安', coordinates: [108.9398, 34.3416] },
    { name: '郑州', coordinates: [113.6254, 34.7466] },
    { name: '长沙', coordinates: [112.9388, 28.2282] },
    { name: '沈阳', coordinates: [123.4328, 41.8045] },
    { name: '青岛', coordinates: [120.3826, 36.0671] }
  ];

  return regions.map(region => {
    const totalRecords = randomInt(3000, 30000);
    return {
      ...region,
      totalRecords,
      digitizationRate: randomFloat(55, 88, 2),
      accessCount: randomInt(1500, 25000)
    };
  });
};

// 高频访问排行数据
export const getTopAccessData = (limit = 15) => {
  const categories = ['文书档案', '科技档案', '会计档案', '基建档案', '声像档案'];
  const titles = [
    '2023年度工作总结报告',
    '项目可行性研究报告',
    '财务审计报告2022',
    '基建工程竣工验收资料',
    '重要会议录音录像资料',
    '技术创新成果鉴定材料',
    '员工培训教材与课件',
    '市场调研报告2023',
    '产品质量检验报告',
    '客户满意度调查分析',
    '安全事故应急预案',
    '知识产权专利申请材料',
    '合作协议与合同文本',
    '年度预算与决算报告'
  ];

  const data = titles.slice(0, limit).map((title, index) => {
    const accessCount = randomInt(500, 5000);
    const lastAccessed = randomDate(new Date(2024, 0, 1), new Date());
    return {
      id: `REC-${2024}-${String(index + 1).padStart(4, '0')}`,
      title,
      category: categories[randomInt(0, categories.length - 1)],
      accessCount,
      lastAccessed: lastAccessed.toLocaleString(),
      digitized: Math.random() > 0.3 // 70% 已数字化
    };
  });

  // 按访问次数排序
  data.sort((a, b) => b.accessCount - a.accessCount);

  return data;
};

// 模拟 API 请求延迟
const delay = (ms = 500) => new Promise(resolve => setTimeout(resolve, ms));

// 档案生命周期数据
export const getLifecycleData = () => {
  const categories = [
    '文书档案', '科技档案', '会计档案', '基建档案', '声像档案',
    '实物档案', '电子档案', '专业档案'
  ];

  const statuses = [
    { name: '待归档', color: '#ee6666' },
    { name: '在库', color: '#91cc75' },
    { name: '借阅中', color: '#fac858' },
    { name: '超期未还', color: '#ff6b6b' },
    { name: '已销毁', color: '#737373' }
  ];

  return categories.map(category => {
    const total = randomInt(5000, 40000);
    const statusData = {};

    // 随机分配状态数量，确保总和接近total
    let remaining = total;
    statuses.forEach((status, index) => {
      if (index === statuses.length - 1) {
        statusData[status.name] = remaining;
      } else {
        const count = randomInt(Math.floor(remaining * 0.1), Math.floor(remaining * 0.4));
        statusData[status.name] = count;
        remaining -= count;
      }
    });

    return {
      category,
      total,
      statuses: statusData,
      statusColors: statuses.reduce((acc, status) => {
        acc[status.name] = status.color;
        return acc;
      }, {})
    };
  });
};

// 操作行为TOP统计数据
export const getActionTopData = (type = 'operation') => {
  const operations = [
    '档案查询', '档案借阅', '档案归还', '档案归档', '档案销毁',
    '档案修改', '档案下载', '档案打印', '档案检索', '档案统计'
  ];

  const departments = [
    '办公室', '人事部', '财务部', '技术部', '市场部',
    '运营部', '法务部', '客服部'
  ];

  const users = [
    '张三', '李四', '王五', '赵六', '钱七',
    '孙八', '周九', '吴十', '郑一', '陈二'
  ];

  let data;

  switch (type) {
    case 'operation':
      data = operations.map(operation => ({
        name: operation,
        count: randomInt(500, 5000),
        percentage: randomFloat(5, 30, 2)
      }));
      break;

    case 'department':
      data = departments.map(dept => ({
        name: dept,
        count: randomInt(300, 3000),
        percentage: randomFloat(3, 20, 2)
      }));
      break;

    case 'user':
      data = users.map(user => ({
        name: user,
        count: randomInt(100, 1500),
        percentage: randomFloat(1, 15, 2)
      }));
      break;

    default:
      data = [];
  }

  // 按数量排序
  data.sort((a, b) => b.count - a.count);

  // 重新计算百分比
  const total = data.reduce((sum, item) => sum + item.count, 0);
  data.forEach(item => {
    item.percentage = parseFloat(((item.count / total) * 100).toFixed(2));
  });

  return data;
};

// 档案安全合规监控 - 档案分布热力图数据
export const getComplianceHeatmapData = () => {
  const departments = [
    '办公室', '人事部', '财务部', '技术部', '市场部',
    '运营部', '法务部', '客服部'
  ];

  const securityLevels = [
    '公开', '秘密', '机密', '绝密'
  ];

  // 各保密级别的基础占比（公开 60%、秘密 25%、机密 10%、绝密 5%）
  const baseRatios = {
    '公开': 60,
    '秘密': 25,
    '机密': 10,
    '绝密': 5
  };

  const data = [];
  let totalRecords = 0;

  // 为每个部门生成各保密级别的档案数量
  departments.forEach(dept => {
    const deptTotal = randomInt(500, 5000); // 部门总档案数
    totalRecords += deptTotal;

    securityLevels.forEach(level => {
      // 根据基础占比随机生成数量，加入一定随机性
      let ratio = baseRatios[level];
      ratio = randomFloat(ratio * 0.7, ratio * 1.3, 2);

      const count = Math.floor(deptTotal * (ratio / 100));

      data.push({
        department: dept,
        securityLevel: level,
        count: count,
        ratio: ratio // 实际占比
      });
    });
  });

  return {
    departments,
    securityLevels,
    data,
    totalRecords
  };
};

// 档案安全合规监控 - 违规操作记录数据
export const getComplianceViolationsData = (days = 7) => {
  const violationTypes = [
    '越权访问', '超时未还', '违规下载', '违规打印',
    '重复借阅', '权限异常', '数据篡改', '未授权访问'
  ];

  const departments = [
    '办公室', '人事部', '财务部', '技术部', '市场部',
    '运营部', '法务部', '客服部'
  ];

  const users = [
    '张三', '李四', '王五', '赵六', '钱七',
    '孙八', '周九', '吴十', '郑一', '陈二',
    '刘三', '周八', '杨九', '黄十', '林一'
  ];

  const violations = [];

  // 生成最近days天的违规记录
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);

    // 每天生成随机数量的违规记录
    const violationCount = randomInt(0, 15); // 每天0-15条记录

    for (let j = 0; j < violationCount; j++) {
      const type = violationTypes[randomInt(0, violationTypes.length - 1)];
      const department = departments[randomInt(0, departments.length - 1)];
      const user = users[randomInt(0, users.length - 1)];

      // 生成随机时间
      const time = new Date(date);
      time.setHours(randomInt(9, 18), randomInt(0, 59), randomInt(0, 59));

      // 生成档案编号
      const recordId = `REC-${date.getFullYear()}-${String(randomInt(1, 9999)).padStart(4, '0')}`;

      // 生成违规原因和处理状态
      let reason, status;
      if (type === '越权访问') {
        reason = `尝试访问${['绝密', '机密', '秘密'][randomInt(0, 2)]}级档案`;
        status = ['已警告', '已处理', '待审核'][randomInt(0, 2)];
      } else if (type === '超时未还') {
        reason = `逾期${randomInt(1, 30)}天未归还档案`;
        status = ['已催还', '已罚款', '待处理'][randomInt(0, 2)];
      } else if (type === '违规下载') {
        reason = `未经授权下载${['机密', '秘密'][randomInt(0, 1)]}级档案`;
        status = ['已禁止下载权限', '已记录', '待审核'][randomInt(0, 2)];
      } else {
        reason = `违反档案管理规定`;
        status = ['已处理', '待处理', '已记录'][randomInt(0, 2)];
      }

      violations.push({
        id: `VIOL-${date.getFullYear()}-${String(randomInt(1, 9999)).padStart(4, '0')}`,
        type: type,
        recordId: recordId,
        department: department,
        user: user,
        time: time.toLocaleString(),
        reason: reason,
        status: status,
        severity: type === '越权访问' ? 'high' : type === '超时未还' ? 'medium' : 'low'
      });
    }
  }

  // 按时间倒序排序
  violations.sort((a, b) => new Date(b.time) - new Date(a.time));

  return violations;
};

// 对外提供的 API 方法
export const api = {
  async getMetrics() {
    await delay(randomInt(300, 800));
    return getMetricData();
  },

  async getCategories() {
    await delay(randomInt(400, 1000));
    return getCategoryData();
  },

  async getYearlyTrend() {
    await delay(randomInt(500, 1200));
    return getYearlyTrendData();
  },

  async getRegions() {
    await delay(randomInt(600, 1500));
    return getRegionData();
  },

  async getTopAccess() {
    await delay(randomInt(400, 1000));
    return getTopAccessData();
  },

  async getLifecycleData() {
    await delay(randomInt(400, 1000));
    return getLifecycleData();
  },

  async getActionTopData(type = 'operation') {
    await delay(randomInt(300, 800));
    return getActionTopData(type);
  },

  async getComplianceHeatmap() {
    await delay(randomInt(400, 1000));
    return getComplianceHeatmapData();
  },

  async getComplianceViolations() {
    await delay(randomInt(300, 800));
    return getComplianceViolationsData();
  }
};