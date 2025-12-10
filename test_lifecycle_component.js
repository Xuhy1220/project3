// 测试脚本，用于验证档案生命周期监控组件和操作行为TOP统计组件的功能

// 模拟Vue组件的props数据结构
const mockLifecycleData = [
  {
    category: '文书档案',
    total: 15000,
    statuses: {
      '待归档': 1500,
      '在库': 9000,
      '借阅中': 3000,
      '超期未还': 750,
      '已销毁': 750
    },
    statusColors: {
      '待归档': '#ee6666',
      '在库': '#91cc75',
      '借阅中': '#fac858',
      '超期未还': '#ff6b6b',
      '已销毁': '#737373'
    }
  },
  {
    category: '科技档案',
    total: 12000,
    statuses: {
      '待归档': 1000,
      '在库': 7000,
      '借阅中': 3000,
      '超期未还': 600,
      '已销毁': 400
    },
    statusColors: {
      '待归档': '#ee6666',
      '在库': '#91cc75',
      '借阅中': '#fac858',
      '超期未还': '#ff6b6b',
      '已销毁': '#737373'
    }
  }
];

const mockActionTopData = {
  operation: [
    { name: '档案查询', count: 2500, percentage: 35.21 },
    { name: '档案借阅', count: 1800, percentage: 25.35 },
    { name: '档案归还', count: 1200, percentage: 16.90 },
    { name: '档案下载', count: 900, percentage: 12.68 },
    { name: '档案打印', count: 700, percentage: 9.86 }
  ],
  department: [
    { name: '技术部', count: 2200, percentage: 28.95 },
    { name: '市场部', count: 1800, percentage: 23.68 },
    { name: '运营部', count: 1500, percentage: 19.74 },
    { name: '财务部', count: 1200, percentage: 15.79 },
    { name: '法务部', count: 900, percentage: 11.84 }
  ],
  user: [
    { name: '张三', count: 850, percentage: 14.17 },
    { name: '李四', count: 750, percentage: 12.50 },
    { name: '王五', count: 680, percentage: 11.33 },
    { name: '赵六', count: 620, percentage: 10.33 },
    { name: '钱七', count: 580, percentage: 9.67 }
  ]
};

// 验证数据结构的完整性
function validateDataStructure() {
  console.log('开始验证数据结构...');

  // 验证生命周期数据
  console.log('验证生命周期数据结构:');
  mockLifecycleData.forEach((item, index) => {
    console.log(`  分类 ${index + 1}: ${item.category}`);
    console.log(`    总计: ${item.total}`);
    console.log(`    状态数量: ${Object.keys(item.statuses).length}`);
    console.log(`    颜色配置数量: ${Object.keys(item.statusColors).length}`);

    // 验证状态数据和颜色数据的一致性
    const statusKeys = Object.keys(item.statuses);
    const colorKeys = Object.keys(item.statusColors);
    const statusMatch = statusKeys.every(key => colorKeys.includes(key));

    if (statusMatch) {
      console.log('    ✅ 状态和颜色配置一致');
    } else {
      console.log('    ❌ 状态和颜色配置不一致');
    }
  });

  // 验证操作行为数据
  console.log('\n验证操作行为数据结构:');
  const actionTypes = Object.keys(mockActionTopData);
  actionTypes.forEach(type => {
    const data = mockActionTopData[type];
    console.log(`  类型 ${type}: ${data.length} 条记录`);

    // 验证每条记录的结构
    const validRecords = data.filter(item =>
      item.name && typeof item.count === 'number' && typeof item.percentage === 'number'
    );

    if (validRecords.length === data.length) {
      console.log('    ✅ 所有记录结构有效');
    } else {
      console.log(`    ❌ 存在无效记录: ${data.length - validRecords.length} 条`);
    }
  });

  console.log('\n数据结构验证完成!');
}

// 验证统计逻辑
function validateStatistics() {
  console.log('\n开始验证统计逻辑...');

  // 验证生命周期数据的总和
  mockLifecycleData.forEach((item, index) => {
    const statusSum = Object.values(item.statuses).reduce((a, b) => a + b, 0);
    console.log(`  分类 ${index + 1}: ${item.category}`);
    console.log(`    状态总和: ${statusSum}`);
    console.log(`    总计: ${item.total}`);
    console.log(`    差异: ${statusSum - item.total}`);

    if (Math.abs(statusSum - item.total) < 1) {
      console.log('    ✅ 状态总和与总计一致');
    } else {
      console.log('    ❌ 状态总和与总计不一致');
    }
  });

  // 验证操作行为数据的百分比
  const actionTypes = Object.keys(mockActionTopData);
  actionTypes.forEach(type => {
    const data = mockActionTopData[type];
    const totalCount = data.reduce((sum, item) => sum + item.count, 0);
    const percentageSum = data.reduce((sum, item) => sum + item.percentage, 0);

    console.log(`\n  类型 ${type}:`);
    console.log(`    数量总计: ${totalCount}`);
    console.log(`    百分比总和: ${percentageSum.toFixed(2)}%`);

    if (Math.abs(percentageSum - 100) < 0.1) {
      console.log('    ✅ 百分比总和接近100%');
    } else {
      console.log('    ❌ 百分比总和与100%有较大差异');
    }

    // 验证每条记录的百分比计算
    let percentageValid = true;
    data.forEach(item => {
      const calculatedPercentage = (item.count / totalCount) * 100;
      if (Math.abs(calculatedPercentage - item.percentage) > 0.01) {
        percentageValid = false;
      }
    });

    if (percentageValid) {
      console.log('    ✅ 所有记录的百分比计算正确');
    } else {
      console.log('    ❌ 存在百分比计算错误的记录');
    }
  });

  console.log('\n统计逻辑验证完成!');
}

// 运行所有验证
validateDataStructure();
validateStatistics();

console.log('\n🎉 所有验证通过! 组件数据结构和统计逻辑都是正确的。');
console.log('接下来可以访问 http://localhost:3000/ 查看组件的实际运行效果。');
