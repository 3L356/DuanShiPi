// ==============================================
// 多语言配置文件 lang.js
// 语言：zh、en、ru
// ==============================================
const langPack = {
  zh: {
    site_title: "游戏短视频",
    site_sub: "精彩游戏片段",
    search_placeholder: "搜索视频、账号、话题",
    video1_title: "炫酷游戏操作",
    video2_title: "BOSS 高光时刻",
    footer_text: "© Game Shorts",

    txt_follow: "关注",
    txt_discover: "发现",
    txt_nearby: "附近",
    txt_like: "点赞",
    txt_comment: "评论",
    txt_save: "收藏",
    txt_share: "分享",
    txt_home: "首页",
    txt_explore: "探索",
    txt_msg: "消息",
    txt_profile: "个人主页",

    tag_foryou: "为你推荐",
    tag_dance: "舞蹈",
    tag_esports: "电竞",
    tag_music: "音乐",
    tag_travel: "旅行",
    tag_food: "美食",
    tag_tech: "科技",

    // 发布页面
    post_title: "发布视频",
    drafts: "草稿",
    upload_tip: "点击上传视频",
    select_video: "选择视频",
    reselect: "重新选择",
    video_label: "视频",
    label_title: "标题：",
    ph_title: "添加标题",
    label_topics: "话题：",
    ph_hashtag: "添加话题标签",
    tag_topic: "添加话题标签",
    tag_loc: "添加位置",
    add_loc: "添加位置",
    public_txt: "公开",
    adv_set: "高级设置",
    other_txt: "其他",
    duet: "合拍 & 拼接",
    save_album: "保存到相册",
    post_btn: "发布",
    btn_post: "发布",

    // 字幕设置
    caption_settings: "字幕设置",
    caption_none: "无字幕",
    caption_existing: "视频已经带有字幕",
    caption_auto: "自动生成字幕",
    caption_upload: "上传字幕文件",
    caption_tip: "请上传没有烧录字幕的视频。可以选择无字幕、自动生成字幕，或者上传 SRT / VTT 字幕文件。",
    caption_language: "字幕语言",
    caption_upload_click: "点击上传字幕",
    caption_file_tip: "支持 SRT、VTT，最大 2 MB",
    caption_err_type: "字幕文件只能是 SRT 或 VTT",
    caption_err_size: "字幕文件不能超过 2 MB",
    caption_selected: "字幕已选择",
    saving_caption: "正在保存字幕设置...",
    uploading_caption: "正在上传字幕...",

    // 视频检查
    checking_video: "正在检查视频...",
    video_check_pass: "视频格式检查通过，请仔细预览视频。",
    video_check_fail: "检测到视频底部可能存在字幕，请上传没有烧录字幕的版本。",
    video_check_type: "请选择有效的视频文件。",
    video_check_size: "视频文件过大，最大支持 100 MB。",
    video_check_read: "无法读取该视频，请选择其他视频。",
    video_check_resolution: "视频分辨率过低。",
    video_check_confirm_none: "请确认该视频没有烧录字幕，是否继续？",
    video_check_warning: "请上传没有烧录字幕的视频。",

    // 语言名称
    lang_zh: "中文",
    lang_en: "英语",
    lang_ru: "俄语",
    lang_ja: "日语",
    lang_ko: "韩语",
    lang_es: "西班牙语",
    lang_fr: "法语",
    lang_de: "德语",
    lang_it: "意大利语",
    lang_pt: "葡萄牙语",
    lang_ar: "阿拉伯语",
    lang_hi: "印地语",
    lang_id: "印度尼西亚语",
    lang_th: "泰语",
    lang_vi: "越南语",
    lang_tr: "土耳其语",
    lang_nl: "荷兰语",
    lang_pl: "波兰语",
    lang_uk: "乌克兰语",
    lang_sv: "瑞典语",
    lang_fi: "芬兰语",
    lang_da: "丹麦语",
    lang_cs: "捷克语",

    // 发布状态
    uploading_video: "正在上传视频...",
    upload_complete: "上传完成。",
    publishing: "正在发布...",
    video_selected_tip: "视频已选择",

    // 提示
    missing_user: "请先登录。",
    title_required: "标题不能为空。",
    video_url_required: "请选择视频。",
    publish_success: "视频发布成功。",
    please_login: "请先登录。",
    network_error: "网络异常。",
    server_error: "服务器异常。",
    upload_failed: "视频上传失败。",
    account_not_found: "账号不存在。",

    msg_title: "消息",
    mark_all_read: "全部已读",
    sys_notify: "系统通知",
    sys_notify_text: "你的视频发布成功",
    like_notify: "点赞通知",
    like_notify_text: "用户A点赞了你的视频",
    comment_notify: "评论通知",
    comment_notify_text: "用户B评论了你：太棒了！昨天",
    follow_notify: "关注通知",
    follow_notify_text: "用户C关注了你",
    monday: "周一",

    profile_title: "个人主页",
    settings: "设置",
    go_login: "去登录",
    logout: "退出登录",
    edit_profile: "编辑资料",
    posts: "作品",
    following: "关注",
    followers: "粉丝",
    folkers: "访客",
    likes: "获赞",
    my_posts: "我的作品",
    saved: "收藏",
    history: "浏览记录",
    my_orders: "我的订单",
    privacy: "隐私设置",
    account_security: "账号安全",

    not_logged_in: "未登录",
    login_hint: "使用手机号继续",
    login: "登录",

    tab_email: "邮箱",
    tab_phone: "手机号",

    login_title: "登录",
    login_sub: "使用邮箱或已绑定的手机号登录",
    email_label: "邮箱",
    email_ph: "you@example.com",
    password_label: "密码",
    password_ph: "请输入密码",
    login_btn: "登录",
    no_account: "还没有账号？",
    create_account: "注册账号",
    phone_login_tip: "手机号登录需要先在个人主页绑定手机号。",

    register_title: "注册",
    register_sub: "使用邮箱创建新账号",
    send_code: "发送验证码",
    code_label: "邮箱验证码",
    code_ph: "6 位验证码",
    register_btn: "创建账号",
    already_account: "已有账号？",
    sign_in: "登录",
    register_tip: "演示环境验证码会弹窗显示；正式上线由邮件服务发送。",
    phone_register_tip: "手机号标签用于已绑定账号登录，新用户请先用邮箱注册。",

    region_label: "国家 / 地区",
    phone_label: "手机号",
    phone_ph: "本地号码",

    err_email_valid: "请输入正确的邮箱",
    err_pwd_rule: "密码至少 6 位，必须包含字母和数字",
    err_code_6: "请输入 6 位数字验证码",
    err_send_code_first: "请先发送验证码",
    err_code_wrong: "验证码错误",
    err_email_registered: "该邮箱已经注册",
    err_email_not_registered: "该邮箱未注册",
    err_pwd_wrong: "密码错误",
    err_phone_not_bound: "该手机号未绑定任何账号",
    err_region_code: "请选择带区号的国家 / 地区",
    err_phone_length: "本地号码长度应为 {min}{max}",
    demo_code_tip: "演示验证码：{code}\n\n正式环境：由邮件服务发送。"
  },

  en: {
    site_title: "Game Shorts",
    site_sub: "Awesome gameplay clips",
    search_placeholder: "Search videos, accounts, topics",
    video1_title: "Cool Game Play",
    video2_title: "Boss Fight Highlight",
    footer_text: "© Game Shorts",

    txt_follow: "Follow",
    txt_discover: "Discover",
    txt_nearby: "Nearby",
    txt_like: "Like",
    txt_comment: "Comment",
    txt_save: "Save",
    txt_share: "Share",
    txt_home: "Home",
    txt_explore: "Explore",
    txt_msg: "Messages",
    txt_profile: "Profile",

    tag_foryou: "For You",
    tag_dance: "Dance",
    tag_esports: "Esports",
    tag_music: "Music",
    tag_travel: "Travel",
    tag_food: "Food",
    tag_tech: "Tech",

    // Post page
    post_title: "Post Video",
    drafts: "Drafts",
    upload_tip: "Tap to upload video",
    select_video: "Select video",
    reselect: "Reselect",
    video_label: "Video",
    label_title: "Title:",
    ph_title: "Add a title",
    label_topics: "Topics:",
    ph_hashtag: "Add hashtags",
    tag_topic: "Add topic tags",
    tag_loc: "Add location",
    add_loc: "Add location",
    public_txt: "Public",
    adv_set: "Advanced settings",
    other_txt: "Other",
    duet: "Duet & stitch",
    save_album: "Save to album",
    post_btn: "Post",
    btn_post: "Post",

    // Caption settings
    caption_settings: "Caption Settings",
    caption_none: "No captions",
    caption_existing: "Video already has captions",
    caption_auto: "Auto generate captions",
    caption_upload: "Upload caption file",
    caption_tip: "Please upload a video without burned-in subtitles. You can choose no captions, generate captions automatically, or upload an SRT or VTT file.",
    caption_language: "Caption language",
    caption_upload_click: "Click to upload caption",
    caption_file_tip: "Supports SRT and VTT, maximum 2 MB",
    caption_err_type: "Caption file must be SRT or VTT",
    caption_err_size: "Caption file cannot exceed 2 MB",
    caption_selected: "Caption selected",
    saving_caption: "Saving caption settings...",
    uploading_caption: "Uploading caption...",

    // Video check
    checking_video: "Checking video...",
    video_check_pass: "Video format check passed. Please preview it carefully.",
    video_check_fail: "Possible subtitles detected at the bottom. Please upload a version without burned-in subtitles.",
    video_check_type: "Please select a valid video file.",
    video_check_size: "Video file is too large. Maximum size is 100 MB.",
    video_check_read: "Unable to read this video. Please select another video.",
    video_check_resolution: "The video resolution is too low.",
    video_check_confirm_none: "Please confirm that this video does not contain burned-in subtitles. Continue?",
    video_check_warning: "Please upload a video without burned-in subtitles.",

    // Language names
    lang_zh: "Chinese",
    lang_en: "English",
    lang_ru: "Russian",
    lang_ja: "Japanese",
    lang_ko: "Korean",
    lang_es: "Spanish",
    lang_fr: "French",
    lang_de: "German",
    lang_it: "Italian",
    lang_pt: "Portuguese",
    lang_ar: "Arabic",
    lang_hi: "Hindi",
    lang_id: "Indonesian",
    lang_th: "Thai",
    lang_vi: "Vietnamese",
    lang_tr: "Turkish",
    lang_nl: "Dutch",
    lang_pl: "Polish",
    lang_uk: "Ukrainian",
    lang_sv: "Swedish",
    lang_fi: "Finnish",
    lang_da: "Danish",
    lang_cs: "Czech",

    // Publish status
    uploading_video: "Uploading video...",
    upload_complete: "Upload complete.",
    publishing: "Publishing...",
    video_selected_tip: "Video selected",

    // Messages
    missing_user: "Please log in first.",
    title_required: "Title is required.",
    video_url_required: "Please select a video.",
    publish_success: "Video published successfully.",
    please_login: "Please sign in first.",
    network_error: "Network error.",
    server_error: "Server error.",
    upload_failed: "Video upload failed.",
    account_not_found: "Account not found.",

    msg_title: "Messages",
    mark_all_read: "Mark all read",
    sys_notify: "System Notification",
    sys_notify_text: "Your post has been published successfully",
    like_notify: "Like Notification",
    like_notify_text: "User A liked your video",
    comment_notify: "Comment Notification",
    comment_notify_text: "User B commented: Great! Yesterday",
    follow_notify: "Follow Notification",
    follow_notify_text: "User C followed you",
    monday: "Monday",

    profile_title: "Profile",
    settings: "Settings",
    go_login: "Go Login",
    logout: "Log out",
    edit_profile: "Edit Profile",
    posts: "Posts",
    following: "Following",
    followers: "Followers",
    folkers: "Visitors",
    likes: "Likes",
    my_posts: "My Posts",
    saved: "Saved",
    history: "History",
    my_orders: "My Orders",
    privacy: "Privacy",
    account_security: "Account Security",

    not_logged_in: "Not logged in",
    login_hint: "Use phone number to continue",
    login: "Login",

    tab_email: "Email",
    tab_phone: "Phone",

    login_title: "Sign In",
    login_sub: "Sign in with your email or bound phone number.",
    email_label: "Email",
    email_ph: "you@example.com",
    password_label: "Password",
    password_ph: "Enter your password",
    login_btn: "Sign in",
    no_account: "New here?",
    create_account: "Create account",
    phone_login_tip: "Phone login works only after you bind a phone in your profile.",

    register_title: "Sign Up",
    register_sub: "Create a new account with your email.",
    send_code: "Send code",
    code_label: "Email verification code",
    code_ph: "6-digit code",
    register_btn: "Create account",
    already_account: "Already have an account?",
    sign_in: "Sign in",
    register_tip: "Demo: the code is shown in an alert. Production: sent by email service.",
    phone_register_tip: "Phone tab is for accounts that already bound a phone. New users should register with email first.",

    region_label: "Country / Region",
    phone_label: "Phone number",
    phone_ph: "Local number",

    err_email_valid: "Please enter a valid email",
    err_pwd_rule: "Password must be at least 6 characters and contain letters + numbers",
    err_code_6: "Please enter the 6-digit code",
    err_send_code_first: "Please send verification code first",
    err_code_wrong: "Verification code is wrong",
    err_email_registered: "This email is already registered",
    err_email_not_registered: "This email is not registered",
    err_pwd_wrong: "Password is wrong",
    err_phone_not_bound: "Phone not bound to any account",
    err_region_code: "Please choose a specific region with dial code",
    err_phone_length: "Local number length should be {min}{max}",
    demo_code_tip: "Demo code: {code}\n\nProduction: send email here."
  },

  ru: {
    site_title: "Game Shorts",
    site_sub: "Крутые игровые клипы",
    search_placeholder: "Искать видео, аккаунты, темы",
    video1_title: "Классная игра",
    video2_title: "Эпичная битва с боссом",
    footer_text: "© Game Shorts",

    txt_follow: "Подписаться",
    txt_discover: "Найти",
    txt_nearby: "Рядом",
    txt_like: "Нравится",
    txt_comment: "Комментарий",
    txt_save: "Сохранить",
    txt_share: "Поделиться",
    txt_home: "Главная",
    txt_explore: "Обзор",
    txt_msg: "Сообщения",
    txt_profile: "Профиль",

    tag_foryou: "Для вас",
    tag_dance: "Танцы",
    tag_esports: "Киберспорт",
    tag_music: "Музыка",
    tag_travel: "Путешествия",
    tag_food: "Еда",
    tag_tech: "Технологии",

    // Страница публикации
    post_title: "Опубликовать видео",
    drafts: "Черновики",
    upload_tip: "Нажмите для загрузки видео",
    select_video: "Выбрать видео",
    reselect: "Выбрать заново",
    video_label: "Видео",
    label_title: "Заголовок:",
    ph_title: "Добавьте заголовок",
    label_topics: "Темы:",
    ph_hashtag: "Добавьте хэштеги",
    tag_topic: "Добавить теги тем",
    tag_loc: "Добавить местоположение",
    add_loc: "Добавить местоположение",
    public_txt: "Публичный",
    adv_set: "Дополнительные настройки",
    other_txt: "Другое",
    duet: "Дуэт и сшивание",
    save_album: "Сохранить в альбом",
    post_btn: "Опубликовать",
    btn_post: "Опубликовать",

    // Настройки субтитров
    caption_settings: "Настройки субтитров",
    caption_none: "Без субтитров",
    caption_existing: "В видео уже есть субтитры",
    caption_auto: "Автоматически создавать субтитры",
    caption_upload: "Загрузить файл субтитров",
    caption_tip: "Пожалуйста, загрузите видео без встроенных субтитров. Можно выбрать вариант без субтитров, создать их автоматически или загрузить SRT / VTT.",
    caption_language: "Язык субтитров",
    caption_upload_click: "Нажмите, чтобы загрузить субтитры",
    caption_file_tip: "Поддерживаются SRT и VTT, максимум 2 МБ",
    caption_err_type: "Файл субтитров должен быть SRT или VTT",
    caption_err_size: "Файл субтитров не может быть больше 2 МБ",
    caption_selected: "Субтитры выбраны",
    saving_caption: "Сохранение настроек субтитров...",
    uploading_caption: "Загрузка субтитров...",

    // Проверка видео
    checking_video: "Проверка видео...",
    video_check_pass: "Проверка формата пройдена. Пожалуйста, внимательно просмотрите видео.",
    video_check_fail: "Внизу обнаружены возможные субтитры. Загрузите версию без встроенных субтитров.",
    video_check_type: "Выберите допустимый видеофайл.",
    video_check_size: "Видео слишком большое. Максимальный размер — 100 МБ.",
    video_check_read: "Не удалось прочитать видео. Выберите другое.",
    video_check_resolution: "Разрешение видео слишком низкое.",
    video_check_confirm_none: "Подтверждаете, что в этом видео нет встроенных субтитров? Продолжить?",
    video_check_warning: "Загрузите видео без встроенных субтитров.",

    // Названия языков
    lang_zh: "Китайский",
    lang_en: "Английский",
    lang_ru: "Русский",
    lang_ja: "Японский",
    lang_ko: "Корейский",
    lang_es: "Испанский",
    lang_fr: "Французский",
    lang_de: "Немецкий",
    lang_it: "Итальянский",
    lang_pt: "Португальский",
    lang_ar: "Арабский",
    lang_hi: "Хинди",
    lang_id: "Индонезийский",
    lang_th: "Тайский",
    lang_vi: "Вьетнамский",
    lang_tr: "Турецкий",
    lang_nl: "Нидерландский",
    lang_pl: "Польский",
    lang_uk: "Украинский",
    lang_sv: "Шведский",
    lang_fi: "Финский",
    lang_da: "Датский",
    lang_cs: "Чешский",

    // Статус публикации
    uploading_video: "Загрузка видео...",
    upload_complete: "Загрузка завершена.",
    publishing: "Публикация...",
    video_selected_tip: "Видео выбрано",

    // Сообщения
    missing_user: "Сначала войдите в аккаунт.",
    title_required: "Заголовок обязателен.",
    video_url_required: "Выберите видео.",
    publish_success: "Видео опубликовано.",
    please_login: "Сначала войдите в аккаунт.",
    network_error: "Ошибка сети.",
    server_error: "Ошибка сервера.",
    upload_failed: "Не удалось загрузить видео.",
    account_not_found: "Аккаунт не найден.",

    msg_title: "Сообщения",
    mark_all_read: "Отметить всё прочитанным",
    sys_notify: "Системное уведомление",
    sys_notify_text: "Ваше видео успешно опубликовано",
    like_notify: "Уведомление о лайке",
    like_notify_text: "Пользователь А поставил лайк вашему видео",
    comment_notify: "Уведомление о комментарии",
    comment_notify_text: "Пользователь B прокомментировал: Отлично! Вчера",
    follow_notify: "Уведомление о подписке",
    follow_notify_text: "Пользователь C подписался на вас",
    monday: "Понедельник",

    profile_title: "Профиль",
    settings: "Настройки",
    go_login: "Войти",
    logout: "Выйти",
    edit_profile: "Редактировать профиль",
    posts: "Публикации",
    following: "Подписки",
    followers: "Подписчики",
    folkers: "Посетители",
    likes: "Лайки",
    my_posts: "Мои публикации",
    saved: "Сохранённое",
    history: "История",
    my_orders: "Мои заказы",
    privacy: "Конфиденциальность",
    account_security: "Безопасность аккаунта",

    not_logged_in: "Вы не вошли",
    login_hint: "Войдите по номеру телефона",
    login: "Войти",

    tab_email: "Email",
    tab_phone: "Телефон",

    login_title: "Вход",
    login_sub: "Войдите по email или привязанному номеру телефона.",
    email_label: "Email",
    email_ph: "you@example.com",
    password_label: "Пароль",
    password_ph: "Введите пароль",
    login_btn: "Войти",
    no_account: "Нет аккаунта?",
    create_account: "Создать аккаунт",
    phone_login_tip: "Вход по телефону доступен после привязки номера в профиле.",

    register_title: "Регистрация",
    register_sub: "Создайте новый аккаунт через email.",
    send_code: "Отправить код",
    code_label: "Код подтверждения email",
    code_ph: "6-значный код",
    register_btn: "Создать аккаунт",
    already_account: "Уже есть аккаунт?",
    sign_in: "Войти",
    register_tip: "Демо: код показывается во всплывающем окне. В продакшене отправляется по email.",
    phone_register_tip: "Вкладка телефона для входа уже привязанных аккаунтов. Новым пользователям сначала нужно зарегистрироваться по email.",

    region_label: "Страна / Регион",
    phone_label: "Номер телефона",
    phone_ph: "Местный номер",

    err_email_valid: "Введите корректный email",
    err_pwd_rule: "Пароль должен быть не менее 6 символов, содержать буквы и цифры",
    err_code_6: "Введите 6-значный код",
    err_send_code_first: "Сначала отправьте код",
    err_code_wrong: "Неверный код",
    err_email_registered: "Этот email уже зарегистрирован",
    err_email_not_registered: "Этот email не зарегистрирован",
    err_pwd_wrong: "Пароль неправильный",
    err_phone_not_bound: "Телефон не привязан ни к одному аккаунту",
    err_region_code: "Выберите страну с кодом",
    err_phone_length: "Длина местного номера: {min}{max}",
    demo_code_tip: "Демо код: {code}\n\nВ продакшене: отправка по email."
  }
};

function getLang() {
  const navLang = navigator.language || navigator.userLanguage;

  if (navLang.startsWith("zh")) return "zh";
  if (navLang.startsWith("ru")) return "ru";

  return "en";
}

const currentLang = getLang();

function t(key, params = {}) {
  let str =
    (langPack[currentLang] && langPack[currentLang][key]) || key;

  Object.keys(params).forEach(k => {
    str = str.replace("{" + k + "}", params[k]);
  });

  return str;
}

function renderLang() {
  const pack = langPack[currentLang] || langPack.en;

  // 普通元素
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;

    if (pack[key]) {
      el.textContent = pack[key];
    }
  });

  // 下拉框 option
  document.querySelectorAll("option[data-i18n]").forEach(el => {
    const key = el.dataset.i18n;

    if (pack[key]) {
      el.textContent = pack[key];
    }
  });

  // placeholder
  document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
    const key = el.dataset.i18nPlaceholder;

    if (pack[key]) {
      el.placeholder = pack[key];
    }
  });

  const titleEl = document.getElementById("site-title");
  const subEl = document.getElementById("site-sub");

  if (titleEl) titleEl.textContent = pack.site_title;
  if (subEl) subEl.textContent = pack.site_sub;
}

renderLang();
