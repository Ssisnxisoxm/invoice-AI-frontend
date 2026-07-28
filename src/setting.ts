export default  {
    /**
     * 系统名称
     */
    title: '合同填报系统',
    /**
     * @type {string | array} 'production' | ['production', 'development']
     * @description Need show err logs component.
     * The default is only used in the production env
     * If you want to also use it in dev, you can pass ['production', 'development']
     */
    errorLog: 'production',
    /**
     * 前端服务端口
     */
    port: 8085,
    /** 后台服务地址*/
    host: 'http://192.168.1.20:8080/api',
}
