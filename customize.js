/* ============================================================================
 * 专属圣诞树个性化配置文件（后续修改首选这一个文件即可！）
 *
 * 使用说明：
 * 1. 部署到 GitHub Pages 后，你可以直接在 GitHub 网页点开本文件右上角「铅笔」图标修改，
 *    点击 Commit changes 后约 30 秒~2 分钟自动生效，网址不会变化。
 * 2. 每次修改完默认标题/主题/祝福后，把下面的 configVersion 数字 +1（例如 2 -> 3），
 *    自己和朋友的手机重新打开链接时就会立刻刷新成你的最新默认内容。
 * ============================================================================ */

window.GCT_CUSTOM = {
  // 每次更新默认内容后把这个数字 +1，让旧浏览器自动同步你的最新默认配置
  configVersion: 2,

  // 1. 顶部两行标题（第一行英文花体，第二行中文手写体，点击均可直接编辑）
  greeting: 'Merry Christmas Rachel',
  greetingSub: '希望你快乐 不止圣诞',

  // 2. 照片拍立得底部印字
  polaroidCaption: 'Merry Christmas Rachel',

  // 3. 默认主题配色：
  //    'classic'      = 经典绿金
  //    'pinkGold'     = 粉金星河
  //    'iceBlue'      = 冰蓝极光
  //    'violetNebula' = 紫罗兰星云
  defaultTheme: 'classic',

  // 4. 默认冬日祝福语 & 烟花秀文字
  blessing: {
    to: 'TO: Rachel',
    body: [
      '圣诞快乐！',
      '希望你快乐，不止圣诞。',
      '但愿这个冬天，爱与好运同在，',
      '在无法预料的未来里，',
      '我们平安就好。',
      '祝眉目舒展，顺问冬安。'
    ].join('\n'),
    sender: '',
    fireworkText: '圣诞快乐'
  },

  // 5. 开场螺旋动画结束后，是否自动播放一次冬日祝福打字机（true = 自动播，false = 点「祝福」预览）
  autoShowBlessing: false,

  // 6. 背景音乐列表（内置两首复古八音盒/电钢纯音乐编配；
  //    若有原曲 MP3/M4A，放入 audio/ 文件夹后把对应 src 填成 './audio/xxx.mp3' 即可自动播放原曲）
  tracks: [
    {
      id: 'sendMyHeart',
      name: '💌 Send My Heart With a Kiss',
      src: ''
    },
    {
      id: 'onlyGirl',
      name: '🌹 Only Girl',
      src: ''
    }
  ],

  // 7. 预设在线照片挂件（最多 25 张，打开链接即可直接看到！）
  presetPhotos: [
    './photos/01.jpg',
    './photos/02.jpg',
    './photos/03.jpg',
    './photos/04.jpg',
    './photos/05.jpg',
    './photos/06.jpg',
    './photos/07.jpg',
    './photos/08.jpg',
    './photos/09.jpg',
    './photos/10.jpg',
    './photos/11.jpg',
    './photos/12.jpg',
    './photos/13.jpg',
    './photos/14.jpg',
    './photos/15.jpg',
    './photos/16.jpg',
    './photos/17.jpg',
    './photos/18.jpg',
    './photos/19.jpg',
    './photos/20.png'
  ]
};
