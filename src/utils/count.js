/** js相乘失精 */
export function countMultiply(data1, data2) {
    let num = ((Number(data1) * 100 || 0) * (Number(data2) * 100 || 0)) / 10000
    return parseFloat(num.toFixed(2));
}
/** js相除失精  %号*/
export function countDivision(data1, data2) {
    if (!data2) return  0
    let num = (Number(data1) * 100) / (Number(data2) * 100 ) * 100
    return parseFloat(num.toFixed(2));
}

// 相除保留两位小数且不四舍五入
export function countDivision2(data1, data2) {
    if (!data2) return  0
    let num = (Number(data1) * 100) / (Number(data2) * 100 ) * 100
    let result = Math.floor(num * 100) / 100;
    return result;
}

/** 千分位不加小数点 */
export const moneyThreeFilter = (value) =>{
    if(!value) return '0';
    value = value - 0;
    return value.toLocaleString()
}

/** js相加失精 */
export function countAdd(data1, data2) {
    let num = ((Number(data1 || 0) * 100 || 0) + (Number(data2 || 0) * 100)) / 100
    return Number(num.toFixed(2));
}
export function countSubtract(data1, data2) {
    let num = ((Number(data1 || 0) * 100 || 0) - (Number(data2 || 0) * 100)) / 100
    return Number(num.toFixed(2));
}
export function countSubtractToFixed4(data1, data2) {
    let num = ((Number(data1 || 0) * 10000 || 0) - (Number(data2 || 0) * 10000)) / 10000
    return Number(num.toFixed(4));
}
/** 金额千分位 */
export const moneyFilter = (value, fixed=2) =>{
    if(typeof value == 'string') return value;
    if(!value) return '0.00';
    value = value - 0;
    return value.toFixed(fixed).replace(/(\d)(?=(\d{3})+\.)/g, "$1,");
}
/** 去除千分位中的‘，’ */
export function delCommafy (num){
    if(!num) return num;
    num = num.toString();
    num = num.replace(/,|，/gi, '');
    return Number(num);
}
/** codeName 展示名称filter */
export const codeNameFilter =(row,name) =>{
    if(row[name+'Code']){
        return `[${row[name+'Code']}] ${row[name+'Name']}`
    }else{
        return row[name+'Name']
    }
}
export const formatCardNumber=(value)=>{
    if(value && value.length > 8) {
        let reg = /^(\d{4})(\d*)(\d{4})$/;
        let str = value.replace(reg, (a, b, c, d)=> {
            return b + c.replace(/\d/g, "*") + d;
        });
        return str
    }else {
        return value
    }
}

export function updateVisible(val, prop) {
    this[prop] = val
}
/**
 * 数字金额转大写
 */

export function digitUppercase(n) {
    n = delCommafy(n)
    const fraction = ['角', '分'];
    const digit = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖'];
    const unit = [['元', '万', '亿'], ['', '拾', '佰', '仟']];
    let num = Math.abs(n);
    let s = '';
    fraction.forEach((item, index) => {
        s += (digit[Math.floor(num * 10 * 10 ** index) % 10] + item).replace(/零./, '');
    });
    s = s || '整';
    num = Math.floor(num);
    for (let i = 0; i < unit[0].length && num > 0; i += 1) {
        let p = '';
        for (let j = 0; j < unit[1].length && num > 0; j += 1) {
            p = digit[num % 10] + unit[1][j] + p;
            num = Math.floor(num / 10);
        }
        s = p.replace(/(零.)*零$/, '').replace(/^$/, '零') + unit[0][i] + s;
    }

    return s
        .replace(/(零.)*零元/, '元')
        .replace(/(零.)+/g, '零')
        .replace(/^整$/, '零元整');
}
