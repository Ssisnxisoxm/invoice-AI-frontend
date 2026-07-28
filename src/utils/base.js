/**
 * 通用js方法封装处理
 * Copyright (c) 2019 liean
 */
import request from '@/utils/request'
import {moneyFilter} from '@/utils/count'

/**
 * 表单组件请求接口方法
 * template: 表单模板 template.params 是特殊接口需要传的字段，配置页面配置
 * query: 大部分需要传的 {year：‘’， deptCode： ‘’}，单位改变的时候再调一次查询接口
 * that： this
 * */
export function getFormOptions(template, query, that) {
  template.forEach(item => {
    if (item.dictKey) {
      that.getDicts(item.dictKey).then(res => {
        that.$set(item, 'options', res.data)
      })
    }
    if (item.treeUrl) {
      let obj = template.params ? Object.assign(query, JSON.parse(template.params)) : query
      request({
        url: item.treeUrl,
        method: 'get',
        params: obj
      }).then(res => {
        that.$set(item, 'options', res.data)
      })
    }
  })
}
/** 获取屏幕宽度计算rem比例 */
export function fontSize(res) {
  let clientWidth = window.innerWidth ||document.documentElement.clientWidth || document.body.clientWidth;
  if(!clientWidth) return;
  let fontSize = 100 * (clientWidth / 1920)
  return res * fontSize;
}
// 日期相差天数
export function datedifference(sDate1, sDate2) {    //sDate1和sDate2是2006-12-18格式
  var dateSpan,
    tempDate,
    iDays;
  if(sDate1 && sDate2) {
    sDate1 = Date.parse(sDate1);
    sDate2 = Date.parse(sDate2);
    dateSpan = sDate2 - sDate1;
    dateSpan = Math.abs(dateSpan);
    iDays = Math.floor(dateSpan / (24 * 3600 * 1000));
  } else {
    iDays = 0
  }

  return iDays
}
// 日期格式化
export function parseTime(time, pattern) {
  if (!time) return null
  if (arguments.length === 0) {
    return null
  }
  const format = pattern || '{y}-{m}-{d} {h}:{i}:{s}'
  let date
  if (typeof time === 'object') {
    date = time
  } else {
    if ((typeof time === 'string') && (/^[0-9]+$/.test(time))) {
      time = parseInt(time)
    }
    if ((typeof time === 'number') && (time.toString().length === 10)) {
      time = time * 1000
    }
    date = new Date(time)
  }
  const formatObj = {
    y: date.getFullYear(),
    m: date.getMonth() + 1,
    d: date.getDate(),
    h: date.getHours(),
    i: date.getMinutes(),
    s: date.getSeconds(),
    a: date.getDay()
  }
  const time_str = format.replace(/{(y|m|d|h|i|s|a)+}/g, (result, key) => {
    let value = formatObj[key]
    // Note: getDay() returns 0 on Sunday
    if (key === 'a') {
      return ['日', '一', '二', '三', '四', '五', '六'][value]
    }
    if (result.length > 0 && value < 10) {
      value = '0' + value
    }
    return value || 0
  })
  return time_str
}

/**
 * 时间戳转化为年 月 日 时 分 秒
 * number: 传入时间戳
 * format：返回格式，支持自定义，但参数必须与formateArr里保持一致
 */
function formatTime(number, format) {

  var formateArr = ['Y', 'M', 'D', 'h', 'm', 's']
  var returnArr = []

  var date = new Date(number)
  returnArr.push(date.getFullYear())
  returnArr.push(formatNumber(date.getMonth() + 1))
  returnArr.push(formatNumber(date.getDate()))

  returnArr.push(formatNumber(date.getHours()))
  returnArr.push(formatNumber(date.getMinutes()))
  returnArr.push(formatNumber(date.getSeconds()))

  for (var i in returnArr) {
    format = format.replace(formateArr[i], returnArr[i])
  }
  return format
}

// 数据转化
function formatNumber(n) {
  n = n.toString()
  return n[1] ? n : '0' + n
}

// ISO8601时间转换
export function ISO8601DateStr2Date(isostr) {
  if (!isostr) return ''
  var parts = isostr.match(/\d+/g)
  var time = new Date(parts[0] + '-' + parts[1] + '-' + parts[2] + ' ' + parts[3] + ':' + parts[4] + ':' + parts[5]).getTime()
  return formatTime(time, 'Y-M-D h:m:s')
}

// 获取当前日期时间
export function nowFormatDate(format) {
  var formateArr = ['Y', 'M', 'D', 'h', 'm', 's']
  var returnArr = []

  var date = new Date()
  returnArr.push(date.getFullYear())
  returnArr.push(formatNumber(date.getMonth() + 1))
  returnArr.push(formatNumber(date.getDate()))

  returnArr.push(formatNumber(date.getHours()))
  returnArr.push(formatNumber(date.getMinutes()))
  returnArr.push(formatNumber(date.getSeconds()))

  for (var i in returnArr) {
    format = format.replace(formateArr[i], returnArr[i])
  }
  return format
}

// 表单重置
export function resetForm(refName) {
  if (this.$refs[refName] !== undefined) {
    this.$refs[refName].resetFields()
  }
}
// 表单
export function clearFormValidate(refName) {
  if (this.$refs[refName] !== undefined && this.$refs[refName][0]) {
    this.$nextTick(() => {
      this.$refs[refName][0].clearValidate()
    })
  }
}

// 添加日期范围
export function addDateRange(params, dateRange) {
  var search = params
  if (null != dateRange) {
    search.params = {
      beginTime: this.dateRange[0],
      endTime: this.dateRange[1]
    }
  }
  return search
}

// 回显数据字典
export function selectDictLabel(datas=[], value) {
  var actions = []
  Object.keys(datas).map((key) => {
    if (datas[key].dictValue == ('' + value)) {
      actions.push(datas[key].dictLabel)
      return false
    }
  })
  if(actions.length) {
    return actions.join('')
  } else {
    return value;
  }
}

// 反 回显数据字典
export function selectDictValue(datas, value) {
  var actions = []
  Object.keys(datas).map((key) => {
    if (datas[key].dictLabel == ('' + value)) {
      actions.push(datas[key].dictValue)
      return false
    }
  })
  return actions.join('')
}



export function downloadTemplate (params) {
  return request({
    url: '/common/moban',
    method: 'get',
    params: params,
    responseType: 'blob'
  })
}

// 字符串格式化(%s )
export function sprintf(str) {
  var args = arguments, flag = true, i = 1
  str = str.replace(/%s/g, function () {
    var arg = args[i++]
    if (typeof arg === 'undefined') {
      flag = false
      return ''
    }
    return arg
  })
  return flag ? str : ''
}

// 实现自动生成生日，性别，年龄
export function getIDInfo(iden) {
  let sex = null
  let birth = null
  let myDate = new Date()
  let month = myDate.getMonth() + 1
  let day = myDate.getDate()
  let age = 0
  let area = {
    11: '北京', 12: '天津', 13: '河北', 14: '山西', 15: '内蒙古', 21: '辽宁', 22: '吉林', 23: '黑龙江',
    31: '上海', 32: '江苏', 33: '浙江', 34: '安徽', 35: '福建', 36: '江西', 37: '山东', 41: '河南', 42: '湖北',
    43: '湖南', 44: '广东', 45: '广西', 46: '海南', 50: '重庆', 51: '四川', 52: '贵州', 53: '云南', 54: '西藏',
    61: '陕西', 62: '甘肃', 63: '青海', 64: '宁夏', 65: '新疆', 71: '台湾', 81: '香港', 82: '澳门', 91: '国外'
  }
  if (iden.length === 18) {
    age = myDate.getFullYear() - iden.substring(6, 10) - 1
    sex = iden.substring(16, 17)
    birth = iden.substring(6, 10) + '-' + iden.substring(10, 12) + '-' + iden.substring(12, 14)
    if (iden.substring(10, 12) < month || iden.substring(10, 12) == month && iden.substring(12, 14) <= day) age++
  }
  if (iden.length === 15) {
    age = myDate.getFullYear() - iden.substring(6, 8) - 1901
    sex = iden.substring(13, 14)
    birth = '19' + iden.substring(6, 8) + '-' + iden.substring(8, 10) + '-' + iden.substring(10, 12)
    if (iden.substring(8, 10) < month || iden.substring(8, 10) == month && iden.substring(10, 12) <= day) age++
  }
  if (sex % 2 === 0) {
    sex = '0'
  } else {
    sex = '1'
  }
  return {
    sex: sex,
    age: age,
    birthday: birth,
    birthplace: area[iden.substring(0, 2)]
  }
}

//

/**
 * 构造树型结构数据
 * @param {*} data 数据源
 * @param {*} id id字段 默认 'id'
 * @param {*} parentId 父节点字段 默认 'parentId'
 * @param {*} children 孩子节点字段 默认 'children'
 * @param {*} rootId 根Id 默认 0
 */
export function handleTree(data, id, parentId, children, rootId) {
  id = id || 'id'
  parentId = parentId || 'parentId'
  children = children || 'children'
  rootId = rootId || 0
  //对源数据深度克隆
  const cloneData = JSON.parse(JSON.stringify(data))
  //循环所有项
  const treeData = cloneData.filter(father => {
    let branchArr = cloneData.filter(child => {
      //返回每一项的子级数组
      return father[id] === child[parentId]
    })
    branchArr.length > 0 ? father.children = branchArr : ''
    //返回第一层
    return father[parentId] === rootId
  })
  return treeData != '' ? treeData : data
}

// 转换字符串，undefined,null等转化为""
export function parseStrEmpty(str) {
  if (!str || str == 'undefined' || str == 'null') {
    return ''
  }
  return str
}
// 转换对象，undefined,null等转化为{}
export function parseObjEmpty(str) {
  if (!str || str == 'undefined' || str == 'null') {
    return {}
  }
  return str
}
// 转换数组，undefined,null等转化为[]
export function parseArrEmpty(str) {
  if (!str || str == 'undefined' || str == 'null') {
    return []
  }
  return str
}
// 转换数字，undefined,null等转化为0
export function parseNumEmpty(str) {
  if (!str || str == 'undefined' || str == 'null') {
    return 0
  }
  return str
}


// 转换英文字符
export function numToEng(num) {
  var A_Z = []
  for (var i = 65; i < 91; i++) {
    A_Z.push(String.fromCharCode(i))
  }
  return A_Z[num - 1]
}

// 转换成excel英文
export function numToExcelEng(n) {
  let ordA = 'A'.charCodeAt(0);
  let ordZ = 'Z'.charCodeAt(0);
  let len = ordZ - ordA + 1;
  let s = "";
  while( n >= 0 ) {
    s = String.fromCharCode(n % len + ordA) + s;
    n = Math.floor(n / len) - 1;
  }
  return s;
}

export function formatExcelDate(numb, format) {
  if(typeof numb === "string") return numb;
  const millisecondsPerDay = 24 * 60 * 60 * 1000;// 每天的毫秒数
  const time = new Date((numb) * 24 * 3600000 + 1)
  time.setYear(time.getFullYear() - 70)
  time.setTime(time.getTime() - millisecondsPerDay); // 减去两天的毫秒数
  const year = time.getFullYear() + ''
  const month = time.getMonth() + 1 + ''
  let date = time.getDate()  + ''
  //区分闰年与平年   最开始没区分  出现了4/0这种情况  日期少了一天
  if(leapyear(year)){
    date = time.getDate() - 1 + ''
  }
  if (format && format.length === 1) {
    return year + format + month + format + date
  }
  return year + '-' + (month < 10 ? '0' + month : month) + '-' + (date < 10 ? '0' + date : date)
}
function leapyear (year) {
  let flag = false;
  if((year % 4 == 0 && year % 100 != 0) || year % 400 == 0){
    flag = true;
  }
  return flag
}
export function getMultiHeader(template) {
  // 如果是二级表头，则传merges
  // 规则：如果有children，则横向，如果没有children，则纵向 + 1；从A1 开始
  let merges = [];
  let multiHeader = []; // 私有方法中再循环出第二层表头
  let tHeader = []; // 第一层表头
  let excelProps = []; // 数据全字段 按顺序
  let num = -1;
  template.forEach((item, index) => {
    tHeader.push(item.name);
    num ++;
    if(item.children && item.children.length) {
      merges.push(`${numToExcelEng(num)}3:${numToExcelEng(num  + item.children.length - 1)}3`);
      item.children.forEach((v, i) => {
        excelProps.push(v);
        if(i !== 0) {
          tHeader.push('');
          num ++;
        }
        multiHeader.push(v.name);
      })
    } else {
      merges.push(`${numToExcelEng(num)}3:${numToExcelEng(num)}4`);
      excelProps.push(item);
      multiHeader.push('');
    }
  })
  return {
    tHeader, multiHeader: [multiHeader], merges, excelProps
  }
}



// el-select中的el-option与select同宽
export function setMinWidth(val) {
  // 无数据的情况下，给请选择提示设置最小宽度
  var domEmpty = document.getElementsByClassName('el-select-dropdown__empty')
  if (domEmpty.length > 0) {
    for (let i = 0; i < domEmpty.length; i++) {
      domEmpty[i].style['min-width'] = val.srcElement.clientWidth + 'px'
    }
  }
  if (val.srcElement) {
    var minWidth = ''
    minWidth = val.srcElement.clientWidth
    return minWidth;
  }
  return
}

/** 格式化treeselect多选文本 */
export const limitTextChange = (val) =>{
  return `+${val}`
}

/**
 * 格式化值集value label
 * @param {String} val 需要格式化的值
 * @param {Array} list 需要格式化的值所查找字典的数组
 * @param {string} valKey 默认不用传 传入value变更的key名  默认dictValue
 * @param {string} nameKey 默认不用传 传入label变更的key名 默认dictLabel  如果传入了valKey 该参数必传
 */
export const dictTextChange = (val,list,valKey,nameKey) => {
  let name = ''
  if(!valKey){
    list.forEach(item => {
      if(item.dictValue == val){
        name = item.dictLabel
      }
    })
  }else{
    list.forEach(item => {
      if(item[valKey] == val){
        name = item[nameKey]
      }
    })
  }
  return name
}

/**
 * @description 导出excel
 * @param element {String} 导出表格的id
 * @param filename {String} 文件名
 * */


//冒泡排序
export function BubbleSort(arr) {
  for(let i = 0;i<arr.length - 1;i++){
    for(let j = i+1;j<arr.length; j++){
      let temp
      if(arr[i] < arr[j]){
        temp = arr[i];
        arr[i] = arr[j];
        arr[j] = temp;
      }
    }
  }
  return arr;
}

// 验证上次文件类型
export function onBeforeUpload(file, allowFileType) {
  let filesuffix = file.name.split('.').pop().toLowerCase()
  const isEXE = filesuffix == 'html' || filesuffix == 'htm'
  const isLt500M = file.size < 500 * 1024 * 1024;
  // 如果传有限制文件格式参数，则判断只能上传当前限制格式
  if(allowFileType && !allowFileType.suffix.includes(filesuffix)) {
    this.$message.error(`只能上传${allowFileType.type}文件!`);
    return false;
  }
  if (isEXE) {
    this.$message.error('不能上传html文件!')
  }
  if (!isLt500M) {
    this.$message.error('上传文件大小不能超过 500MB!')
  }
  return !isEXE && isLt500M
}

/**
 * @description: 获取n个月后的日期
 * @param {String} dtstr 日期
 * @param {String} n 几个月
 * @return: 日期
 */
export function addmulMonth(date, num) {  
  if (!date || !num) return;             
  var num1 = parseInt(num);
  var d = new Date(date); 
  
  var thisMonth = d.getMonth() + 1;
  var thisYear = d.getFullYear();
  var thisDay = d.getDate();
  var dateStr = "";
  var addCount = thisMonth + num1;
  var diffMonthCount = parseInt(addCount / 12); //取整
  
  if ((thisMonth + num1) === 12 * diffMonthCount) { //如果是本年
    if ((thisMonth + num1) === 12) {
      diffMonthCount = 0;
    } else {
      diffMonthCount = diffMonthCount - 1;
    }
  }
  if (thisMonth + num1 > 12) { //如果是大于一年
    thisYear += diffMonthCount;
  }
  thisMonth = (addCount) - 12 * diffMonthCount;
  if (thisMonth < 10) {
    thisMonth = "0" + thisMonth;
  }
  
  var thatDate = new Date(thisYear, thisMonth, 0); //当天数为0 js自动处理为上一月的最后一天
  var thatDay = thatDate.getDate();//指定年月的当月最大天数
  let m1 = date.substring(5, 7); 
  if (thisDay === 30 || thisDay === 31 || (m1 === "02" && thisDay >= 28)) {
    thisDay = thatDay;
    if (date) {
      let m2 = date.substring(5, 10); 
      //  成立日为2月份，且期限为整年的判断闰年
      if (m2 === "02-28" && num % 12 === 0) {
        if (!(thisYear % (thisYear % 100 ? 4 : 400))) {
          thisDay = "29";
        }
      }
    }
    dateStr = thisYear + "-" + thisMonth + "-" + thisDay; 
  } else {
    dateStr = addMonth2(date, num);
  }
  return dateStr;
}
function addMonth2(date, num) {
  var monthnum = 0;
  if (typeof (num) === "string") { monthnum = parseInt(num); } else { monthnum = num; }
  if (typeof (date) === "string") { date = new Date(date); }
  var year = date.getFullYear();
  var month = date.getMonth() + 1;
  var day = date.getDate();
  var sumMonths = month + monthnum;
  var newyear = year + parseInt(sumMonths / 12);
  var newmonth = sumMonths % 12;
  var newday = day;
  let newmonth2 = "";
  if (newmonth < 1) {
    if (newmonth === 0) newyear--;
    newmonth2 = 0 - (sumMonths - 1) % 12; 
  } 
  var da = new Date(newyear, newmonth2, 0);
  newmonth = newmonth === 0 ? "12" : newmonth;
    var _day = da.getDate() < newday ? da.getDate() : newday;
  _day = _day < 10 && String(_day).length === 1 ? "0" + _day : _day;
  newmonth = newmonth < 10 && String(newmonth).length === 1 ? "0" + newmonth : newmonth;
  return newyear + "-" + newmonth + "-" + _day;
}

/**
 * @description: 获取当前的日期往前推一年，并设置起止日期（应用场景，日期区间查询条件）
 * 例如：今天2023-11-25  返回的结果为 ["2022-01-01","2022-11-25"]
 * @return: 日期区间 createTime: []
 */
export function setLastYearcreateTime(){
		let createTime = []
  	let startDay = new Date()
		startDay.setFullYear(startDay.getFullYear() - 1)
    startDay.setDate(1);
    startDay.setMonth(0);
		let endDay = new Date()
		endDay.setFullYear(endDay.getFullYear() - 1)
    endDay.setDate(31);
    endDay.setMonth(11)
  	createTime[0]= parseTime(startDay,'{y}-{m}-{d}')
    createTime[1]= parseTime(endDay,'{y}-{m}-{d}')
  	return createTime
}

/**
 * 电子会计档案那边的跳转
 * flag: 传入的判断依据
 * accountVoucherQuery：记账凭证的跳转传参
 * otherQuery：非记账凭证的参数
 */
export function electronicFileJump(flag,accountVoucherQuery,otherQuery) {
	// 如果传有限制文件格式参数，则判断只能上传当前限制格式
  if(flag == "") {
    this.$message.warning(`暂无可查看的附件!`);
    return false;
  }
  switch (flag) {
		case "accounting_voucher": //记账凭证
			this.$router.push({
				path: "/electronicArchives/accountVoucherData",
				query: accountVoucherQuery,
			});
			break;
		case "accounting_book_general_ledger": //会计账簿-总账
			this.$router.push({
				path: "/electronicArchives/generalLedger",
				query: otherQuery,
			});
			break;
		case "accounting_book_detail": //会计账簿-明细账
			this.$router.push({
				path: "/electronicArchives/itemizedAccount",
				query: otherQuery,
			});
			break;
		case "accounting_book_daily": //"会计账簿-日记账
			this.$router.push({
				path: "/electronicArchives/dayBook",
				query: otherQuery,
			});
			break;
		case "accounting_book_balance": //会计账簿-科目余额
			this.$router.push({
				path: "/electronicArchives/accountBalance",
				query: otherQuery,
			});
			break;
		case "asset_card": //资产卡片
			this.$router.push({
				path: "/electronicArchives/assetCardData",
				query: { ids: accountVoucherQuery.ids },
			});
			break;
		case "contract_record": //"合同备案"
			this.$router.push({
				path: "/electronicArchives/contractRecordData",
				query: { ids: accountVoucherQuery.ids },
			});
			break;
		case "expense_approval": //"报销审批单"
			this.$router.push({
				path: "/electronicArchives/approvalBusinessData",
				query: { ids: accountVoucherQuery.ids },
			});
			break;
		case "financial_note": //"财政票据"
			this.$router.push({
				path: "/electronicArchives/medicalInvoiceData",
				query: { ids: accountVoucherQuery.ids },
			});
			break;
		case "procurement_tender": //"采购招投标"
			this.$router.push({
				path: "/electronicArchives/procurementBiddingData",
				query: { ids: accountVoucherQuery.ids },
			});
			break;
		case "salary_register": //"工资清册"
			this.$router.push({
				path: "/electronicArchives/payrollData",
				query: { ids: accountVoucherQuery.ids },
			});
			break;
		case "tax_invoice": //"税务发票"
			this.$router.push({
				path: "/electronicArchives/taxInvoiceData",
				query: { ids: accountVoucherQuery.ids },
			});
			break;
	}
}

