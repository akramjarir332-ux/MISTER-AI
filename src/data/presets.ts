import { VideoStyle, AspectRatio, CameraMotion, VideoProject, MusicOption, VoiceOption } from '../types';

export interface StyleConfig {
  id: VideoStyle;
  nameAr: string;
  nameEn: string;
  description: string;
  badge: string;
  promptModifier: string;
  previewGradient: string;
  thumbnail: string;
}

export const VIDEO_STYLES: StyleConfig[] = [
  {
    id: 'cinematic',
    nameAr: 'سينمائي (Cinematic)',
    nameEn: 'Cinematic Movie',
    description: 'إضاءة سينمائية احترافية بجودة هوليوود وعدسات anamorphic',
    badge: '8K Ultra HD',
    promptModifier: 'cinematic lighting, 8k resolution, shot on 35mm lens, photorealistic, atmospheric fog, color graded master shot, depth of field, dramatic shadows',
    previewGradient: 'from-amber-600/30 via-orange-950/40 to-slate-950',
    thumbnail: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'realistic',
    nameAr: 'واقعي فائق (Realistic)',
    nameEn: 'Hyper Realistic',
    description: 'تفاصيل فائقة الدقة تحاكي تصوير الكاميرات الحقيقية',
    badge: 'Photoreal',
    promptModifier: 'hyperrealistic, ultra detailed textures, natural sunlight, high shutter speed, realistic physics, 4k ultra hd footage, lifelike motion',
    previewGradient: 'from-blue-600/30 via-cyan-950/40 to-slate-950',
    thumbnail: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'anime',
    nameAr: 'أنمي ياباني (Anime)',
    nameEn: 'Anime Makoto Shinkai',
    description: 'رسوم يابانية ملهمة بستايل شينكاي واستوديو غيبلي',
    badge: 'Shinkai Style',
    promptModifier: 'makoto shinkai anime style, vibrant sky, glowing clouds, emotional lighting, hand-drawn anime aesthetic, highly detailed background, ufotable animation quality',
    previewGradient: 'from-indigo-600/30 via-purple-950/40 to-slate-950',
    thumbnail: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'cyberpunk',
    nameAr: 'سايبربانك (Cyberpunk)',
    nameEn: 'Cyberpunk Neon',
    description: 'أضواء نيون مبهرة، مدن مستقبلية، هولوجرام وأمطار ليلية',
    badge: 'Neon Glow',
    promptModifier: 'cyberpunk aesthetic, rainy neon city night, glowing blue and purple hologram billboards, reflection puddles, volumetric smoke, futuristic high-tech metropolis',
    previewGradient: 'from-cyan-500/30 via-purple-950/40 to-slate-950',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'gaming',
    nameAr: 'ألعاب أنريل (Gaming UE5)',
    nameEn: 'Unreal Engine 5',
    description: 'رسوميات ثلاثية الأبعاد بستايل محرك Unreal 5 والتتبع الضوئي',
    badge: 'Ray Tracing',
    promptModifier: 'unreal engine 5 render, octane render, ray tracing reflections, cinematic gaming trailer, hyper detailed 3d graphics, dynamic particle effects',
    previewGradient: 'from-emerald-600/30 via-teal-950/40 to-slate-950',
    thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'cartoon',
    nameAr: 'كرتون 3D (3D Cartoon)',
    nameEn: '3D Pixar Animation',
    description: 'شخصيات مرحة وملونة بأسلوب أفلام بيكسار وديزني',
    badge: 'Pixar Style',
    promptModifier: 'disney pixar 3d animation style, cute character design, soft subsurface scattering, vibrant warm colors, smooth expressive motion, family movie aesthetic',
    previewGradient: 'from-pink-600/30 via-rose-950/40 to-slate-950',
    thumbnail: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: 'fantasy',
    nameAr: 'فانتازيا سحرية (Fantasy)',
    nameEn: 'Epic Fantasy',
    description: 'عوالم أسطورية، مخلوقات سحرية وتأثيرات ضوئية خرافية',
    badge: 'Mystical',
    promptModifier: 'epic fantasy environment, glowing magical runes, bioluminescent flora, ancient crystalline ruins, mythical atmosphere, celestial aura',
    previewGradient: 'from-violet-600/30 via-fuchsia-950/40 to-slate-950',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
  },
  {
    id: '3d-render',
    nameAr: 'رندر تجريدي (3D Render)',
    nameEn: 'Modern 3D Art',
    description: 'أشكال هندسية راقية، زجاج متوهج وسوائل معدنية',
    badge: 'Octane Art',
    promptModifier: 'octane 3d render, frosted glass textures, fluid iridescent metallic shapes, soft studio illumination, minimalist luxury aesthetic',
    previewGradient: 'from-sky-600/30 via-slate-900 to-slate-950',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
  }
];

export const ASPECT_RATIOS: { id: AspectRatio; nameAr: string; nameEn: string; icon: string; ratioClass: string; dimensions: string }[] = [
  { id: '16:9', nameAr: 'يوتيوب / شاشات (16:9)', nameEn: 'YouTube & Desktop', icon: 'monitor', ratioClass: 'aspect-video', dimensions: '1920 × 1080' },
  { id: '9:16', nameAr: 'تيك توك / ريلز (9:16)', nameEn: 'TikTok & Reels & Shorts', icon: 'smartphone', ratioClass: 'aspect-[9/16]', dimensions: '1080 × 1920' },
  { id: '1:1', nameAr: 'مربع انستغرام (1:1)', nameEn: 'Instagram Square', icon: 'square', ratioClass: 'aspect-square', dimensions: '1080 × 1080' },
];

export const CAMERA_MOTIONS: { id: CameraMotion; nameAr: string; nameEn: string; desc: string; icon: string }[] = [
  { id: 'zoom-in', nameAr: 'تقريب تدريجي (Zoom In)', nameEn: 'Slow Zoom In', desc: 'تركيز الكاميرا والاقتراب من الهدف', icon: 'zoom-in' },
  { id: 'zoom-out', nameAr: 'ابتعاد واسع (Zoom Out)', nameEn: 'Reveal Zoom Out', desc: 'كشف المشهد المحيط بالابتعاد', icon: 'zoom-out' },
  { id: 'pan-right', nameAr: 'تحريك لليمين (Pan Right)', nameEn: 'Pan Right', desc: 'حركة أفقية سينمائية نحو اليمين', icon: 'arrow-right' },
  { id: 'pan-left', nameAr: 'تحريك لليسار (Pan Left)', nameEn: 'Pan Left', desc: 'حركة أفقية سينمائية نحو اليسار', icon: 'arrow-left' },
  { id: 'orbit', nameAr: 'دوران 360 (Orbit)', nameEn: 'Orbital Spin', desc: 'دوران الكاميرا الدائري حول العنصر', icon: 'rotate-cw' },
  { id: 'fpv-drone', nameAr: 'طيران درون سريع (FPV Drone)', nameEn: 'FPV Flythrough', desc: 'طيران سينمائي سريع يمر عبر المشهد', icon: 'navigation' },
  { id: 'static', nameAr: 'ثابت سينمائي (Cinematic Still)', nameEn: 'Subtle Motion', desc: 'ثبات الكاميرا مع حركة خفيفة للعناصر', icon: 'camera' },
];

export const MUSIC_OPTIONS: { id: MusicOption; nameAr: string; nameEn: string; emoji: string; desc: string }[] = [
  { id: 'cinematic', nameAr: 'سينمائي هوليوود (Cinematic)', nameEn: 'Hollywood Cinematic', emoji: '🎬', desc: 'موسيقى أوركسترالية ضخمة بأسلوب أفلام هوليوود' },
  { id: 'epic', nameAr: 'ملحمي حماسي (Epic)', nameEn: 'Epic Orchestral & Drums', emoji: '⚔️', desc: 'طبول وأبواق ملحمية للمعارك والبطولات' },
  { id: 'sad', nameAr: 'حزين ومؤثر (Sad)', nameEn: 'Melancholic Piano & Cello', emoji: '🌧️', desc: 'بيانو وتشيلو حزين ومؤثر للمشاهد الدرامية' },
  { id: 'emotional', nameAr: 'عاطفي ودافئ (Emotional)', nameEn: 'Warm & Touching Strings', emoji: '❤️', desc: 'ألحان دافئة تلامس المشاعر والقلوب' },
  { id: 'calm', nameAr: 'هادئ وتأملي (Calm)', nameEn: 'Peaceful Ambient Flora', emoji: '🌿', desc: 'أنغام هادئة للاسترخاء والتأمل والطبيعة' },
  { id: 'horror', nameAr: 'رعب وتشويق (Horror)', nameEn: 'Eerie Mystery & Suspense', emoji: '👻', desc: 'أصوات مرعبة وغامضة للمشاهد المظلمة' },
  { id: 'funny', nameAr: 'كوميدي ومرح (Funny)', nameEn: 'Playful Comedy & Swing', emoji: '🤡', desc: 'إيقاعات مرحة وقفزات بأسلوب الكرتون والكوميديا' },
  { id: 'gaming', nameAr: 'ألعاب وسينث (Gaming)', nameEn: 'Cyberpunk Retro Synthwave', emoji: '🎮', desc: 'موسيقى إلكترونية حماسية لمشاهد الألعاب والمستقبل' },
  { id: 'none', nameAr: 'بدون موسيقى خلفية (Mute)', nameEn: 'No Background Music', emoji: '🔇', desc: 'التركيز على أصوات البيئة والمؤثرات فقط' },
];

export const VOICE_OPTIONS: { id: VoiceOption; nameAr: string; nameEn: string; gender: 'Male' | 'Female'; language: string; flag: string }[] = [
  { id: 'arabic-male', nameAr: 'عمر (عربي فصيح - رجالي)', nameEn: 'Omar (Arabic Male)', gender: 'Male', language: 'العربية الفصحى', flag: '🇸🇦' },
  { id: 'arabic-female', nameAr: 'مريم (عربي فصيح - نسائي)', nameEn: 'Maryam (Arabic Female)', gender: 'Female', language: 'العربية الفصحى', flag: '🇸🇦' },
  { id: 'darija-male', nameAr: 'ياسين (دارجة مغربية - رجالي)', nameEn: 'Yassine (Moroccan Darija Male)', gender: 'Male', language: 'الدارجة المغربية', flag: '🇲🇦' },
  { id: 'darija-female', nameAr: 'خديجة (دارجة مغربية - نسائي)', nameEn: 'Khadija (Moroccan Darija Female)', gender: 'Female', language: 'الدارجة المغربية', flag: '🇲🇦' },
  { id: 'english-male', nameAr: 'Zephyr (إنجليزي - سينمائي عميق)', nameEn: 'Zephyr (English Male)', gender: 'Male', language: 'English', flag: '🇺🇸' },
  { id: 'english-female', nameAr: 'Kore (إنجليزي - نسائي ناعم)', nameEn: 'Kore (English Female)', gender: 'Female', language: 'English', flag: '🇺🇸' },
  { id: 'french-male', nameAr: 'Jean (فرنسي - رجالي وثائقي)', nameEn: 'Jean (French Male)', gender: 'Male', language: 'Français', flag: '🇫🇷' },
  { id: 'french-female', nameAr: 'Amélie (فرنسي - نسائي أنيق)', nameEn: 'Amélie (French Female)', gender: 'Female', language: 'Français', flag: '🇫🇷' },
];

export const SFX_OPTIONS: { id: string; nameAr: string; nameEn: string; emoji: string }[] = [
  { id: 'rain', nameAr: 'تساقط المطر والرعد', nameEn: 'Rain & Thunder', emoji: '🌧️' },
  { id: 'footsteps', nameAr: 'وقع الأقدام والمشي', nameEn: 'Footsteps & Walking', emoji: '👟' },
  { id: 'wind', nameAr: 'هبوب الرياح والعواصف', nameEn: 'Wind & Breeze', emoji: '💨' },
  { id: 'door', nameAr: 'فتح الأبواب والصرير', nameEn: 'Door Creak & Latch', emoji: '🚪' },
  { id: 'explosion', nameAr: 'انفجارات ومؤثرات قوية', nameEn: 'Explosion & Impact', emoji: '💥' },
  { id: 'car', nameAr: 'محركات وسرعة سيارات', nameEn: 'Car & Engine Speed', emoji: '🏎️' },
  { id: 'ocean', nameAr: 'أمواج البحر والمحيط', nameEn: 'Ocean Waves', emoji: '🌊' },
  { id: 'birds', nameAr: 'تغريد الطيور والطبيعة', nameEn: 'Nature & Birds', emoji: '🐦' },
];

export const INSPIRATION_PROMPTS = [
  {
    titleAr: 'سيارة خارقة في طوكيو المستقبلية',
    titleEn: 'Futuristic Supercar in Tokyo Night',
    promptAr: 'سيارة رياضية نيون مستقبلية تنطلق بسرعة فائقة في شوارع طوكيو ليلاً تحت المطر، مع انعكاسات ضوئية مذهلة على الأسفلت ولوحات إعلانية هولوغرافية متوهجة',
    promptEn: 'A futuristic glowing cyber sports car drifting at high speed through rainy neon Tokyo streets at midnight, photorealistic water splash reflections, volumetric neon fog, 8k cinematic shot',
    style: 'cyberpunk' as VideoStyle,
    aspectRatio: '16:9' as AspectRatio,
    cameraMotion: 'fpv-drone' as CameraMotion,
  },
  {
    titleAr: 'رائد فضاء يكتشف كوكباً سحرياً',
    titleEn: 'Astronaut on Alien Bioluminescent World',
    promptAr: 'رائد فضاء يمشي بخطوات بطيئة على سطح كوكب فضائي غريب مليء بنباتات عملاقة متوهجة باللون الأزرق والبنفسجي، مع كواكب عملاقة تدور في السماء الصافية',
    promptEn: 'Cinematic shot of an astronaut exploring a glowing bioluminescent alien jungle at twilight, majestic floating islands, neon spores drifting in air, 8k Unreal Engine 5 render',
    style: 'cinematic' as VideoStyle,
    aspectRatio: '9:16' as AspectRatio,
    cameraMotion: 'zoom-in' as CameraMotion,
  },
  {
    titleAr: 'مبارزة ساموراي تحت أزهار الكرز',
    titleEn: 'Samurai duel under Sakura Storm',
    promptAr: 'محارب ساموراي أسطوري يستل سيفه المضيء في معبد قديم بينما تتساقط بتلات أزهار الساكورا مع هبوب عاصفة رعدية قوية في الخلفية',
    promptEn: 'Epic anime master samurai drawing a glowing katana sword in front of an ancient mountain temple, swirling pink cherry blossom storm, lightning flashing in the dark dramatic sky, Makoto Shinkai aesthetic',
    style: 'anime' as VideoStyle,
    aspectRatio: '16:9' as AspectRatio,
    cameraMotion: 'orbit' as CameraMotion,
  },
  {
    titleAr: 'تنين ذهبي أسطوري يعبر السحاب',
    titleEn: 'Golden Dragon soaring over Clouds',
    promptAr: 'تنين صيني أسطوري ذهبي عملاق يسبح بين الغيوم الذهبية عند شروق الشمس فوق قمم الجبال الثلجية، مع جزيئات ذهبية متطايرة وحركة أجنحة مهيبة',
    promptEn: 'Majestic ancient golden dragon soaring gracefully through golden sunset clouds above snow-capped mystical mountain peaks, shining scales, particle light effects, cinematic masterpiece',
    style: 'fantasy' as VideoStyle,
    aspectRatio: '9:16' as AspectRatio,
    cameraMotion: 'pan-right' as CameraMotion,
  },
  {
    titleAr: 'مخلوق كرتوني لطيف في غابة مسحورة',
    titleEn: 'Cute 3D Character in Enchanted Forest',
    promptAr: 'مخلوق فراء صغير لطيف ذو عيون كبيرة لامعة يكتشف فطرًا متوهجًا في غابة سحرية مرحة بأسلوب أفلام ديزني وبيكسار ثلاثية الأبعاد',
    promptEn: 'Adorable tiny fluffy creature with big expressive shiny eyes interacting with glowing magical mushroom, Pixar 3D animation style, warm soft lighting, whimsical mood',
    style: 'cartoon' as VideoStyle,
    aspectRatio: '1:1' as AspectRatio,
    cameraMotion: 'zoom-in' as CameraMotion,
  }
];

export const INITIAL_SHOWCASE_VIDEOS: VideoProject[] = [
  {
    id: 'showcase-1',
    title: 'Neon Cyber Odyssey - طوكيو 2099',
    prompt: 'A futuristic cyber warrior racing on a photon light motorcycle through cyberpunk neo-metropolis at midnight, rainy streets with neon cyan reflections, volumetric fog',
    mode: 'text-to-video',
    style: 'cyberpunk',
    aspectRatio: '16:9',
    cameraMotion: 'fpv-drone',
    durationSeconds: 10,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
    hasVoiceover: true,
    voice: 'arabic-male',
    music: 'cyberpunk-synth',
    hasSubtitles: true,
    subtitleScript: 'في عام 2099، أصبحت شوارع طوكيو مسرحاً للضوء والسرعة والذكاء الاصطناعي الخارق.',
    createdAt: Date.now() - 1000 * 60 * 60 * 4,
    viewsCount: 2430,
    likesCount: 512,
  },
  {
    id: 'showcase-2',
    title: 'Echoes of the Cosmos - رائد الفضاء الكوني',
    prompt: 'Cinematic astronaut exploring a mystical glowing bioluminescent planet with floating islands, glowing spores, and double rings galaxy in the sky',
    mode: 'text-to-video',
    style: 'cinematic',
    aspectRatio: '9:16',
    cameraMotion: 'zoom-in',
    durationSeconds: 12,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=800&auto=format&fit=crop&q=80',
    hasVoiceover: true,
    voice: 'arabic-female',
    music: 'epic-orchestral',
    hasSubtitles: true,
    subtitleScript: 'عندما عبرنا البوابة الكونية، وجدنا عالماً لم تره عين بشر من قبل.',
    createdAt: Date.now() - 1000 * 60 * 60 * 12,
    viewsCount: 4180,
    likesCount: 890,
  },
  {
    id: 'showcase-3',
    title: 'Cherry Blossom Blade - سيف الساكورا',
    prompt: 'Anime samurai walking in slow motion under blooming sakura storm with glowing katana sword, dramatic sunset lighting, Makoto Shinkai style',
    mode: 'image-to-video',
    style: 'anime',
    aspectRatio: '16:9',
    cameraMotion: 'pan-right',
    durationSeconds: 8,
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&auto=format&fit=crop&q=80',
    hasVoiceover: true,
    voice: 'arabic-male',
    music: 'ambient-peaceful',
    hasSubtitles: true,
    subtitleScript: 'الهدوء الذي يسبق العاصفة، شرف المحارب لا ينطفئ أبداً.',
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
    viewsCount: 1890,
    likesCount: 420,
  }
];

export const STORY_TEMPLATES = [
  {
    titleAr: 'سر الروبوت الأخير في المدينة الغارقة',
    titleEn: 'The Last Robot in the Sunken City',
    descriptionAr: 'قصة خيال علمي مؤثرة عن غواص يكتشف آخر روبوت حافظ لأسرار الحضارة تحت المحيط',
    fullStory: `في أعماق المحيط الهادئ، وسط أطلال مدينة مستقبلية غارقة منذ قرون، كان الغواص الشاب طارق يبحث عن مصادر طاقة نادرة.
فجأة، انبعث شعاع أزرق خافت من تحت ركام قصر كريستالي قديم. اقترب طارق بحذر ليزيل الطحالب البحرية عن هيكل معدني متطور.
كان روبوتًا ذكيًا من الطراز الأخير، فتح عينيه الضوئيتين وبدأ في بث رسالة هولوغرافية ثلاثية الأبعاد تنير ظلام الأعماق.
احتوت الرسالة على خريطة سرية تكشف موقع آخر واحة عذبة قادرة على إعادة الحياة لسطح الأرض الجاف.
انطلق طارق برفقة الروبوت في رحلة صعود ملحمية نحو السطح، لتبدأ أعظم مغامرة لإنقاذ البشرية.`,
    suggestedStyle: 'cyberpunk' as VideoStyle,
    suggestedAspectRatio: '16:9' as AspectRatio,
  },
  {
    titleAr: 'أسطورة تنين الجبال الجليدية',
    titleEn: 'Legend of the Frost Dragon',
    descriptionAr: 'ملحمة فانتازيا عن رحلة فتاة شجاعة للبحث عن التنين الحارس لإنقاذ قريتها من الشتاء الأبدي',
    fullStory: `في قرية نائية محاصرة بالثلوج الدائمة، كانت الأسطورة تحكي عن تنين كريستالي نائم في قمة جبل الصقيع.
قررت الفتاة الشجاعة سلمى تسلق الجبل العاصف بمفردها، حاملة شعلة الأمل الأخيرة لقريتها.
عبرت الجسور الجليدية المعلقة وواجهت عواصف ثلجية عاتية دون أن تستسلم.
عند القمة المرتفعة، توهجت الشعلة واستيقظ التنين العظيم ناثراً جزيئات من النور الذهبي الدافئ.
حلق التنين فوق الوادي، ليذيب الجليد ويعيد الربيع وأزهار الساكورا إلى قريتها من جديد.`,
    suggestedStyle: 'fantasy' as VideoStyle,
    suggestedAspectRatio: '9:16' as AspectRatio,
  },
  {
    titleAr: 'مغامرة الأرنب الصغير وسفينة الفضاء',
    titleEn: 'Little Bunny & the Space Rocket',
    descriptionAr: 'قصة كرتونية مرحة للأطفال عن أرنب ذكي يصنع صاروخاً من الجزر للوصول إلى القمر المصنوع من الجبن',
    fullStory: `في حديقة خضراء مليئة بالألوان، كان الأرنب الذكي بيبو يحلم بالسفر إلى القمر ليتذوق جبال الجبن المزعومة.
جمع بيبو قطع الخشب وعصير الجزر الفوار، وبنى أصغر وأجمل صاروخ فضائي برتقالي.
في ليلة مقمرة، ارتدى خوذته الزجاجية وضغط على الزر الأحمر الكبير لينطلق الصاروخ نحو النجوم.
طار بين الكواكب الملونة والشهب المتلألئة في مغامرة مرحة وخفيفة الظل.
هبط بيبو بسلام على سطح القمر، واكتشف أن أجمل ما في الكون هو المغامرة ومشاركة الاكتشاف مع أصدقائه.`,
    suggestedStyle: 'cartoon' as VideoStyle,
    suggestedAspectRatio: '1:1' as AspectRatio,
  }
];
