// internal-lang.js
// 内部页面 + 登录 / 注册翻译
// 语言：en、zh、ru

const internalPack = {
    en: {
        // =====================
        // 登录页
        // =====================
        login_title: "Sign In",
        login_sub: "Sign in with your email or phone number.",
        tab_email: "Email",
        tab_phone: "Phone",
        email_label: "Email",
        email_ph: "you@example.com",
        password_label: "Password",
        password_ph: "Enter your password",
        login_btn: "Sign in",
        no_account: "New here?",
        create_account: "Create account",
        login_tip: "Use the account you registered with.",
        phone_login_tip: "Phone login works only after you bind a phone in your profile.",

        // =====================
        // 注册页
        // =====================
        register_title: "Sign Up",
        register_sub: "Create a new account.",
        send_code: "Send code",
        code_label: "Email verification code",
        code_ph: "6-digit code",
        register_btn: "Create account",
        already_account: "Already have an account?",
        sign_in: "Sign in",
        register_tip: "Your account can be an email address or phone number.",
        phone_register_tip: "Phone tab is for accounts that already bound a phone. New users should register with email first.",

        // =====================
        // 地区 / 手机号
        // =====================
        region_label: "Country / Region",
        phone_label: "Phone",
        phone_ph: "Local number",
        at_least_6: "At least 6 characters, with letters and numbers",

        country_china: "China",
        country_russia: "Russia",
        country_us_ca: "United States / Canada",
        country_uk: "United Kingdom",
        country_germany: "Germany",
        country_japan: "Japan",
        country_korea: "South Korea",
        country_brazil: "Brazil",
        country_india: "India",
        other_region: "Other",

        // =====================
        // 旧版本地校验提示（保留）
        // =====================
        err_email_valid: "Please enter a valid email",
        err_pwd_rule: "Password must be at least 6 characters and include letters and numbers",
        err_code_6: "Please enter the 6-digit code",
        err_send_code_first: "Please send verification code first",
        err_code_wrong: "Verification code is wrong",
        err_email_registered: "This email is already registered",
        err_email_not_registered: "This email is not registered",
        err_pwd_wrong: "Password is wrong",
        err_phone_not_bound: "Phone not bound to any account",
        err_phone_registered: "This phone number is already registered",
        err_region_code: "Please choose a specific region with dial code",
        err_phone_length: "Local number length should be {min}-{max}",
        demo_code_tip: "Demo code: {code}\n\nProduction: sent by email service.",

        // =====================
        // 后端接口返回提示
        // =====================
        missing_fields: "Please fill in all required fields.",
        password_short: "Password must be at least 6 characters.",
        invalid_account: "Invalid email or phone number.",
        account_registered: "This account is already registered.",
        register_success: "Registration successful.",
        account_not_found: "Account not found.",
        incorrect_password: "Incorrect password.",
        login_success: "Login successful.",
        server_error: "Server error. Please try again later.",
        network_error: "Network error. Please check your connection.",

        // =====================
        // edit-profile.html
        // =====================
        edit_profile: "Edit Profile",
        save: "Save",
        change_avatar: "Change avatar",
        username: "Username",
        username_ph: "Enter your username",
        bio: "Bio",
        bio_ph: "Tell us about yourself",
        err_username_empty: "Username cannot be empty",

        // =====================
        // my-posts.html
        // =====================
        my_posts: "My Posts",
        no_posts: "No posts yet",
        upload_now: "Upload",
        untitled: "Untitled",
        views: "views",

        // =====================
        // follow.html
        // =====================
        following: "Following",
        followers: "Followers",
        search_user: "Search users",
        follow: "Follow",
        following_btn: "Following",
        no_following: "No following yet",
        no_followers: "No followers yet",

        // =====================
        // likes.html
        // =====================
        likes: "Likes",
        no_likes: "No likes yet",

        // =====================
        // favorites.html
        // =====================
        favorites: "Favorites",
        videos: "Videos",
        creators: "Creators",
        no_favorite_videos: "No favorite videos yet",
        no_favorite_creators: "No favorite creators yet",

        // =====================
        // history.html
        // =====================
        history: "Watch History",
        clear: "Clear",
        today: "Today",
        yesterday: "Yesterday",
        no_history: "No watch history",

        // =====================
        // orders.html
        // =====================
        my_orders: "My Orders",
        all: "All",
        pending: "Pending",
        paid: "Paid",
        shipped: "Shipped",
        completed: "Completed",
        cancelled: "Cancelled",
        no_orders: "No orders yet",
        no_orders_desc: "Your orders will show up here",

        // =====================
        // privacy.html
        // =====================
        privacy: "Privacy",
        account: "Account",
        content: "Content",
        messages: "Messages",
        data: "Data",
        private_account: "Private Account",
        private_account_desc: "Only approved followers can see your content",
        show_followers: "Show Followers",
        show_followers_desc: "Let others see your follower list",
        show_following: "Show Following",
        show_following_desc: "Let others see who you follow",
        allow_duet: "Allow Duet",
        allow_duet_desc: "Let others create duets with your videos",
        allow_download: "Allow Download",
        allow_download_desc: "Let others save your videos",
        allow_comments: "Allow Comments",
        allow_comments_desc: "People can comment on your videos",
        who_can_message: "Who Can Message You",
        everyone: "Everyone",
        followers_only: "Followers only",
        no_one: "No one",
        blocked_accounts: "Blocked Accounts",
        blocked_accounts_desc: "Manage accounts you have blocked",
        personalized_recommendations: "Personalized Recommendations",
        personalized_recommendations_desc: "Use your activity to recommend videos",
        activity_status: "Activity Status",
        activity_status_desc: "Show when you are online",
        save_changes: "Save Changes",
        delete_account: "Delete Account",

        // =====================
        // account-security.html
        // =====================
        account_security: "Account Security",
        login_info: "Login Info",
        password_desc: "Last changed 30 days ago",
        set: "Set",
        phone_number: "Phone Number",
        phone_desc: "Used for login and verification",
        email: "Email",
        email_desc: "Not linked",
        add: "Add",
        protection: "Protection",
        two_factor: "Two-Factor Authentication",
        two_factor_desc: "Require a code when signing in on a new device",
        on: "On",
        off: "Off",
        recovery_code: "Recovery Code",
        recovery_code_desc: "Use it if you lose access to your phone",
        login_devices: "Login Devices",
        current_device: "Current device",
        logout_other_devices: "Log Out Other Devices",
        deactivate_account: "Deactivate Account",
        deactivate_desc: "Temporarily hide your profile and videos"
    },

    zh: {
        // =====================
        // 登录页
        // =====================
        login_title: "登录",
        login_sub: "使用邮箱或手机号登录",
        tab_email: "邮箱",
        tab_phone: "手机号",
        email_label: "邮箱",
        email_ph: "you@example.com",
        password_label: "密码",
        password_ph: "请输入密码",
        login_btn: "登录",
        no_account: "还没有账号？",
        create_account: "注册账号",
        login_tip: "请使用你注册时填写的账号。",
        phone_login_tip: "手机号登录需要先在个人主页绑定手机号。",

        // =====================
        // 注册页
        // =====================
        register_title: "注册",
        register_sub: "创建一个新账号。",
        send_code: "发送验证码",
        code_label: "邮箱验证码",
        code_ph: "6 位验证码",
        register_btn: "创建账号",
        already_account: "已有账号？",
        sign_in: "登录",
        register_tip: "账号可以是邮箱地址或手机号。",
        phone_register_tip: "手机号标签用于已绑定账号登录，新用户请先用邮箱注册。",

        // =====================
        // 地区 / 手机号
        // =====================
        region_label: "国家 / 地区",
        phone_label: "手机号",
        phone_ph: "本地号码",
        at_least_6: "至少 6 位，需包含字母和数字",

        country_china: "中国",
        country_russia: "俄罗斯",
        country_us_ca: "美国 / 加拿大",
        country_uk: "英国",
        country_germany: "德国",
        country_japan: "日本",
        country_korea: "韩国",
        country_brazil: "巴西",
        country_india: "印度",
        other_region: "其他",

        // =====================
        // 旧版本地校验提示（保留）
        // =====================
        err_email_valid: "请输入正确的邮箱",
        err_pwd_rule: "密码至少 6 位，需包含字母和数字",
        err_code_6: "请输入 6 位数字验证码",
        err_send_code_first: "请先发送验证码",
        err_code_wrong: "验证码错误",
        err_email_registered: "该邮箱已经注册",
        err_email_not_registered: "该邮箱未注册",
        err_pwd_wrong: "密码错误",
        err_phone_not_bound: "该手机号未绑定任何账号",
        err_phone_registered: "该手机号已经注册",
        err_region_code: "请选择带区号的国家 / 地区",
        err_phone_length: "本地号码长度应为 {min}-{max}",
        demo_code_tip: "演示验证码：{code}\n\n正式环境：由邮件服务发送。",

        // =====================
        // 后端接口返回提示
        // =====================
        missing_fields: "请填写所有必填项。",
        password_short: "密码至少需要 6 位。",
        invalid_account: "邮箱或手机号格式不正确。",
        account_registered: "该账号已经注册。",
        register_success: "注册成功。",
        account_not_found: "账号不存在。",
        incorrect_password: "密码错误。",
        login_success: "登录成功。",
        server_error: "服务器错误，请稍后再试。",
        network_error: "网络错误，请检查网络连接。",

        // =====================
        // edit-profile.html
        // =====================
        edit_profile: "编辑资料",
        save: "保存",
        change_avatar: "更换头像",
        username: "昵称",
        username_ph: "输入昵称",
        bio: "简介",
        bio_ph: "介绍一下自己",
        err_username_empty: "昵称不能为空",

        // =====================
        // my-posts.html
        // =====================
        my_posts: "我的作品",
        no_posts: "还没有作品",
        upload_now: "去发布",
        untitled: "未命名",
        views: "次观看",

        // =====================
        // follow.html
        // =====================
        following: "关注",
        followers: "粉丝",
        search_user: "搜索用户",
        follow: "关注",
        following_btn: "已关注",
        no_following: "还没有关注",
        no_followers: "还没有粉丝",

        // =====================
        // likes.html
        // =====================
        likes: "获赞",
        no_likes: "还没有获赞",

        // =====================
        // favorites.html
        // =====================
        favorites: "收藏",
        videos: "视频",
        creators: "创作者",
        no_favorite_videos: "还没有收藏视频",
        no_favorite_creators: "还没有收藏创作者",

        // =====================
        // history.html
        // =====================
        history: "浏览记录",
        clear: "清空",
        today: "今天",
        yesterday: "昨天",
        no_history: "暂无浏览记录",

        // =====================
        // orders.html
        // =====================
        my_orders: "我的订单",
        all: "全部",
        pending: "待付款",
        paid: "已付款",
        shipped: "已发货",
        completed: "已完成",
        cancelled: "已取消",
        no_orders: "暂无订单",
        no_orders_desc: "你的订单会显示在这里",

        // =====================
        // privacy.html
        // =====================
        privacy: "隐私设置",
        account: "账号",
        content: "内容",
        messages: "私信",
        data: "数据",
        private_account: "私密账号",
        private_account_desc: "只有批准的粉丝才能查看你的内容",
        show_followers: "展示粉丝列表",
        show_followers_desc: "允许别人查看你的粉丝",
        show_following: "展示关注列表",
        show_following_desc: "允许别人查看你关注的人",
        allow_duet: "允许合拍",
        allow_duet_desc: "允许别人和你的视频合拍",
        allow_download: "允许下载",
        allow_download_desc: "允许别人保存你的视频",
        allow_comments: "允许评论",
        allow_comments_desc: "别人可以评论你的视频",
        who_can_message: "谁可以私信你",
        everyone: "所有人",
        followers_only: "仅粉丝",
        no_one: "无人",
        blocked_accounts: "拉黑账号",
        blocked_accounts_desc: "管理你拉黑的账号",
        personalized_recommendations: "个性化推荐",
        personalized_recommendations_desc: "根据你的活动推荐视频",
        activity_status: "在线状态",
        activity_status_desc: "显示你是否在线",
        save_changes: "保存修改",
        delete_account: "删除账号",

        // =====================
        // account-security.html
        // =====================
        account_security: "账号安全",
        login_info: "登录信息",
        password_desc: "上次修改于 30 天前",
        set: "已设置",
        phone_number: "手机号",
        phone_desc: "用于登录和验证",
        email: "邮箱",
        email_desc: "尚未绑定",
        add: "添加",
        protection: "安全保护",
        two_factor: "二次验证",
        two_factor_desc: "新设备登录时需要验证码",
        on: "开启",
        off: "关闭",
        recovery_code: "恢复码",
        recovery_code_desc: "手机无法使用时使用",
        login_devices: "登录设备",
        current_device: "当前设备",
        logout_other_devices: "退出其他设备",
        deactivate_account: "停用账号",
        deactivate_desc: "暂时隐藏你的主页和作品"
    },

    ru: {
        // =====================
        // 登录页
        // =====================
        login_title: "Вход",
        login_sub: "Войдите по email или номеру телефона.",
        tab_email: "Email",
        tab_phone: "Телефон",
        email_label: "Email",
        email_ph: "you@example.com",
        password_label: "Пароль",
        password_ph: "Введите пароль",
        login_btn: "Войти",
        no_account: "Нет аккаунта?",
        create_account: "Создать аккаунт",
        login_tip: "Используйте аккаунт, который вы зарегистрировали.",
        phone_login_tip: "Вход по телефону доступен после привязки номера в профиле.",

        // =====================
        // 注册页
        // =====================
        register_title: "Регистрация",
        register_sub: "Создайте новый аккаунт.",
        send_code: "Отправить код",
        code_label: "Код подтверждения email",
        code_ph: "6-значный код",
        register_btn: "Создать аккаунт",
        already_account: "Уже есть аккаунт?",
        sign_in: "Войти",
        register_tip: "Аккаунтом может быть email или номер телефона.",
        phone_register_tip: "Вкладка телефона для входа уже привязанных аккаунтов. Новым пользователям сначала нужно зарегистрироваться по email.",

        // =====================
        // 地区 / 手机号
        // =====================
        region_label: "Страна / Регион",
        phone_label: "Номер телефона",
        phone_ph: "Местный номер",
        at_least_6: "Минимум 6 символов, буквы и цифры",

        country_china: "Китай",
        country_russia: "Россия",
        country_us_ca: "США / Канада",
        country_uk: "Великобритания",
        country_germany: "Германия",
        country_japan: "Япония",
        country_korea: "Южная Корея",
        country_brazil: "Бразилия",
        country_india: "Индия",
        other_region: "Другая",

        // =====================
        // 旧版本地校验提示（保留）
        // =====================
        err_email_valid: "Введите корректный email",
        err_pwd_rule: "Пароль должен быть не менее 6 символов и содержать буквы и цифры",
        err_code_6: "Введите 6-значный код",
        err_send_code_first: "Сначала отправьте код",
        err_code_wrong: "Неверный код",
        err_email_registered: "Этот email уже зарегистрирован",
        err_email_not_registered: "Этот email не зарегистрирован",
        err_pwd_wrong: "Пароль неправильный",
        err_phone_not_bound: "Телефон не привязан ни к одному аккаунту",
        err_phone_registered: "Этот номер уже зарегистрирован",
        err_region_code: "Выберите страну с кодом",
        err_phone_length: "Длина местного номера: {min}-{max}",
        demo_code_tip: "Демо код: {code}\n\nВ продакшене: отправка по email.",

        // =====================
        // 后端接口返回提示
        // =====================
        missing_fields: "Заполните все обязательные поля.",
        password_short: "Пароль должен быть не менее 6 символов.",
        invalid_account: "Неверный email или номер телефона.",
        account_registered: "Этот аккаунт уже зарегистрирован.",
        register_success: "Регистрация прошла успешно.",
        account_not_found: "Аккаунт не найден.",
        incorrect_password: "Неверный пароль.",
        login_success: "Вход выполнен успешно.",
        server_error: "Ошибка сервера. Попробуйте позже.",
        network_error: "Ошибка сети. Проверьте подключение.",

        // =====================
        // edit-profile.html
        // =====================
        edit_profile: "Редактировать профиль",
        save: "Сохранить",
        change_avatar: "Сменить аватар",
        username: "Имя пользователя",
        username_ph: "Введите имя",
        bio: "О себе",
        bio_ph: "Расскажите о себе",
        err_username_empty: "Имя не может быть пустым",

        // =====================
        // my-posts.html
        // =====================
        my_posts: "Мои публикации",
        no_posts: "Пока нет публикаций",
        upload_now: "Опубликовать",
        untitled: "Без названия",
        views: "просмотров",

        // =====================
        // follow.html
        // =====================
        following: "Подписки",
        followers: "Подписчики",
        search_user: "Поиск пользователей",
        follow: "Подписаться",
        following_btn: "Вы подписаны",
        no_following: "Пока нет подписок",
        no_followers: "Пока нет подписчиков",

        // =====================
        // likes.html
        // =====================
        likes: "Лайки",
        no_likes: "Пока нет лайков",

        // =====================
        // favorites.html
        // =====================
        favorites: "Избранное",
        videos: "Видео",
        creators: "Авторы",
        no_favorite_videos: "Пока нет избранных видео",
        no_favorite_creators: "Пока нет избранных авторов",

        // =====================
        // history.html
        // =====================
        history: "История просмотров",
        clear: "Очистить",
        today: "Сегодня",
        yesterday: "Вчера",
        no_history: "История просмотров пуста",

        // =====================
        // orders.html
        // =====================
        my_orders: "Мои заказы",
        all: "Все",
        pending: "Ожидают",
        paid: "Оплачены",
        shipped: "Отправлены",
        completed: "Завершены",
        cancelled: "Отменены",
        no_orders: "Пока нет заказов",
        no_orders_desc: "Ваши заказы появятся здесь",

        // =====================
        // privacy.html
        // =====================
        privacy: "Конфиденциальность",
        account: "Аккаунт",
        content: "Контент",
        messages: "Сообщения",
        data: "Данные",
        private_account: "Закрытый аккаунт",
        private_account_desc: "Только одобренные подписчики видят контент",
        show_followers: "Показывать подписчиков",
        show_followers_desc: "Разрешить другим видеть список подписчиков",
        show_following: "Показывать подписки",
        show_following_desc: "Разрешить другим видеть ваши подписки",
        allow_duet: "Разрешить дуэты",
        allow_duet_desc: "Разрешить создавать дуэты с вашими видео",
        allow_download: "Разрешить скачивание",
        allow_download_desc: "Разрешить сохранять ваши видео",
        allow_comments: "Разрешить комментарии",
        allow_comments_desc: "Люди могут комментировать ваши видео",
        who_can_message: "Кто может писать вам",
        everyone: "Все",
        followers_only: "Только подписчики",
        no_one: "Никто",
        blocked_accounts: "Заблокированные аккаунты",
        blocked_accounts_desc: "Управление заблокированными аккаунтами",
        personalized_recommendations: "Персональные рекомендации",
        personalized_recommendations_desc: "Использовать активность для рекомендаций",
        activity_status: "Статус активности",
        activity_status_desc: "Показывать, когда вы онлайн",
        save_changes: "Сохранить изменения",
        delete_account: "Удалить аккаунт",

        // =====================
        // account-security.html
        // =====================
        account_security: "Безопасность аккаунта",
        login_info: "Данные входа",
        password_desc: "Последнее изменение 30 дней назад",
        set: "Установлен",
        phone_number: "Номер телефона",
        phone_desc: "Используется для входа и проверки",
        email: "Электронная почта",
        email_desc: "Не привязана",
        add: "Добавить",
        protection: "Защита",
        two_factor: "Двухфакторная аутентификация",
        two_factor_desc: "Требуется код при входе с нового устройства",
        on: "Вкл",
        off: "Выкл",
        recovery_code: "Код восстановления",
        recovery_code_desc: "Используйте, если потеряли доступ к телефону",
        login_devices: "Устройства входа",
        current_device: "Текущее устройство",
        logout_other_devices: "Выйти на других устройствах",
        deactivate_account: "Деактивировать аккаунт",
        deactivate_desc: "Временно скрыть профиль и видео"
    }
};

// 获取当前语言
function getInternalLang() {
    const navLang = navigator.language || navigator.userLanguage || "en";

    if (navLang.startsWith("zh")) return "zh";
    if (navLang.startsWith("ru")) return "ru";

    return "en";
}

// 翻译单个 key，支持 {min}、{max} 占位符
function tInternal(key, params = {}) {
    const lang = getInternalLang();
    let str = (internalPack[lang] && internalPack[lang][key]) || key;

    Object.keys(params).forEach(k => {
        str = str.replace("{" + k + "}", params[k]);
    });

    return str;
}

// 渲染页面里所有带 data-i18n 的文字
function renderInternalLang() {
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        el.textContent = tInternal(key);
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        const key = el.getAttribute("data-i18n-placeholder");
        el.placeholder = tInternal(key);
    });
}
