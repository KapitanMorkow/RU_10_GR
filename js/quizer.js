let sec_per_turn = 30;

let sec = 0;
let song_count = 0;
let poster_count = 1;
let answers;
let correct = 0;
let score = 0;
let f_packages = 1;
let m_packages = 1;
let gr_packages = 1;
let hardcore_level = 1;
let options;
let skill = '';
let rate = '';
let lang = '';
let year = '';
let genre = '';
let artist_type = '';
let audioPath = 'audio/ru/';
let imgPath = 'img/';
let finalMessage = '';
let modeToggle;
let setMedia;
let rightAnswer;
let toggleFlag = false;
let withoutAnswers = false;
let isSingle = true;
let audio;
let start_count_down = false;
let rating = [];
let songs_backup;
let overall;

function mirror(txt, speed = 20, color){
$('#mirror_txt').replaceWith( '<marquee id="mirror_txt" class="font text-center align-middle ' + color + '" direction="up" scrolldelay="1" scrollamount="' + speed + '" behavior="slide"><font id="road_text">' + txt + '</font></marquee>' );
}

function mirror_eval(txt, speed = 20, color){
$('#eval_txt').replaceWith( '<marquee id="eval_txt" class="font text-center align-middle ' + color + '" direction="up" scrolldelay="1" scrollamount="' + speed + '" behavior="slide"><font id="road_text">' + txt + '</font></marquee>' );
}

function choose(num){
	$('#pause').show();
	let answer = '';
	if(num){
		answer = options[num-1];
	} else {
		answer = $('#answer_input').val();
	}
	start_count_down = false;
	if(audio && audio.paused){
		audio.play();
	}
	modeToggle();
	let group = songs[song_count].group;
	let song = songs[song_count].song;
	let song_year = songs[song_count].year;
	if(!song_year) {
		song_year = '';
	} else {
		song_year = ' (' + song_year + ')';
	}
	if(answer.toUpperCase() == songs[song_count].group.toUpperCase()){
		mirror_eval(rightAnswer(song_year), 20, "green");
		$("#option_" + num).addClass("green");
		correct++;
		if (!~rate.indexOf('+ ' + group)){
			$('#rate').html(rate = '<br/>+ ' + group + rate);
		}
		$('#score').html(++score);
	} else {
		mirror_eval(rightAnswer(song_year), 20, "red");
		$("#option_" + num).addClass("red");
		$('#skill').html(skill = '<br/>- ' + group + '<br/>"' + song + '"' + song_year + skill);
	}
		toggleGameButton();
		next();
}

function rightAnswer_EN(){
	return songs[song_count].song;
}

function rightAnswer_RU(year){
	return songs[song_count].group + ' "' + songs[song_count].song + '"' + year;
}

function next(){
	if(song_count==songs.length-1){
		$('#song_count').html(song_count+1);
		$('#song').css("visibility", "hidden");
		$('#mirror').show();
		let overall = songs.length
		let percent = calculatePercent(correct,overall);
		let msg = 'Верно: ' + percent + '%('
		+ correct + '/' + overall + ').';
		let color = 'red';
		if(percent>=65){
			color = 'green';
			msg+=finalMessage; 
		} else{
			msg+=' Послушайте ещё песенок и попробуйте снова.'
		}
		mirror(msg, 20, color);
		emptyOptions();
		song_count=0;
		shuffle(songs);
	} else {
		$('#song_count').html(++song_count);
		toggleLearn();
	}
}

function calculatePercent(correct,overall){
	let num = correct/overall*100;
	return parseFloat(num).toFixed(0);
}

function toggle(){
	if($('#learn').is('[disabled]')){
		$('#learn').prop('disabled', false);
		$('.game_button').prop('disabled', true);
	} else {
		$('#learn').prop('disabled', true);
		$('.game_button').prop('disabled', false);
	}
}

function toggleLearn(){
	if($('#learn').is('[disabled]')){
		$('#learn').prop('disabled', false);
	} else {
		$('#learn').prop('disabled', true);
	}
}

function toggleGameButton(){
	if($('.game_button').is('[disabled]')){
		$('.game_button').prop('disabled', false);
	} else {
		$('.game_button').prop('disabled', true);
	}
}

let lang_letter;

function learn(){
	hide_navi_icons();
	if(withoutAnswers){
		$('.without_answers').show();
	} else {
		$('.answer').show();
	}
	$('#pause').hide();
	$('#back').hide();
	$('#package_content').hide();
	$('#answer_input').val('');
	decolorOptions();
	modeToggle();
	toggleLearn();
	toggleGameButton();
	randomAnswers();
	setMedia();
	count_down(sec_per_turn);
	$('#mirror').hide();
}

async function sec_15(){
	if(audio.paused){
		audio.play();
		count_down(15);
	} else {
		audio.currentTime += 15;
		if(time_left < 15){
			time_left = 15;
		}
	}
}

function song_pause() {
	if(audio.paused){
		audio.play();
	} else {
		audio.pause();
	}
}

let time_left = 0;
async function count_down(end){
	start_count_down = true;
	time_left = end;
	while(start_count_down && time_left-- > 0){
		await sleep(1000);
		if(isSingle){	
			$('#sec').html(new Intl.NumberFormat().format(sec+=1));
		} else if(isP1Turn) {
			$('#p1_sec').html(new Intl.NumberFormat().format(p1_sec+=1));
		} else {
			$('#p2_sec').html(new Intl.NumberFormat().format(p2_sec+=1));
		}
	}
	if(start_count_down){
		audio.pause();
	}
}

let time_min = 0;
async function count_time(){
	while(true){
		await sleep(60000);
		$('#min').html(++time_min);
	}
}

function time_toggle() {
	$('#sec_h2').toggle();
	$('#min_h2').toggle();
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function decolorOptions(){
	for(let i = 1; i <= 4; i++){
		$("#option_" + i).removeClass("red");
		$("#option_" + i).removeClass("green");
	}
}

function setAudio(){
	if(audio){
		audio.pause();
	}
	if(!songs[song_count].audioPath){
		audio = new Audio(audioPath + songs[song_count].id + '.mp3');
	} else {
		audio = new Audio(songs[song_count].audioPath + '.mp3');
	}
	audio.play();
}

function randomAnswers(){
	options = [];
	let current_answers = answers;
	current_answers = removeDuplicates(current_answers);
	let correctAnswer = songs[song_count].group;
	options.push(correctAnswer);
	removeItemOnce(current_answers,correctAnswer);
	if(current_answers.length > 4){
		removeItemOnce(answers,correctAnswer);
	} else {
		current_answers = removeItemOnce(removeDuplicates(songs.map(item=>item.group)),correctAnswer);
	}
	shuffle(current_answers);
	options.push(current_answers[0]);
	options.push(current_answers[1]);
	options.push(current_answers[2]);
	shuffle(options);
	$('#option_1').html(options[0]);
	$('#option_2').html(options[1]);
	$('#option_3').html(options[2]);
	$('#option_4').html(options[3]);
}

function skipGroup(flag, group){
	group = group.replace("#", "'");
	if(!flag.checked){
		songs = jQuery.grep(songs, function(value) {
		  return value.group != group;
		});
		answers = songs.map(item=>item.group);
		$('#total').html(songs.length);
	} else {
		$('.group_item').prop('checked', true);
		songs = songs_backup;
		answers = songs.map(item=>item.group);
		$('#total').html(songs.length);
	}
}

function emptyOptions(){
	$('#option_1').html('');
	$('#option_2').html('');
	$('#option_3').html('');
	$('#option_4').html('');
}

function removeItemOnce(arr, value) {
  var index = arr.indexOf(value);
  if (index > -1) {
    arr.splice(index, 1);
  }
  return arr;
}

function removeDuplicates(arr) {
	var uniqueValues = [];
	$.each(arr, function(i, el){
		if($.inArray(el, uniqueValues) === -1) uniqueValues.push(el);
	});
	return uniqueValues;
}

function shuffle(array) {
  array.sort(() => Math.random() - 0.5);
}

function getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

function play_pause() {
   var mediaVideo = $("#song").get(0);
   if (mediaVideo.paused) {
       mediaVideo.play();
   } else {
       mediaVideo.pause();
  }
}

function toggleArtist(){
	if(toggleFlag){
		$('#artist').attr("src",  songs[song_count].imgPath + ".jpg");
		$('#artist').toggle();
	} else {
		toggleFlag = true;
	}
}

function load(){
	$('#answer_input').keypress(function (e) {
	  if (e.which == 13) {
		choose();
		return false;
	  }
	});	
	setup();
}

// RU songs
const ru_2010_gr_icon = [
	'ru_pop',
	'ru_rock',
	'ru_rock_2',
	'pop'
];

const RU_2010_GR_PACK_1 = 1;
const RU_2010_GR_PACK_2 = 2;
const RU_2010_GR_PACK_3 = 3;
const RU_2010_GR_PACK_4 = 4;

let ru_2010_gr = [
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Чай вдвоем',
		song : "Белое платье",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Любэ',
		song : "Всё опять начинается",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Потап и Настя',
		song : "Чумачечая весна",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Потап и Настя',
		song : "Если вдруг",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Градусы',
		song : "Голая (2011)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Reflex',
		song : "Я буду небом твоим",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : '5sta Family',
		song : "Вместе мы (2012)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Дискотека Авария',
		song : "Прогноз погоды (ft Кристина Орбакайте)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Градусы',
		song : "Заметает (2014)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Пикник',
		song : 'Сияние (2019)',
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Burito',
		song : "По волнам (2017)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'ДДТ',
		song : "Песня о свободе (2011)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Hatters',
		song : "Да, со мной не просто (2017)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Сплин',
		song : "Когда пройдёт 100 лет (2018)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Алиса',
		song : "Дождь и я (2010)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Мумий Тролль',
		song : "Девочкодруг (2010)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Ю-Питер',
		song : "Дети минут (2010)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Stigmata',
		song : "Время (2012)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'СерьГа',
		song : "Детское сердце (2011)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Би-2',
		song : "Компромисс (2014)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Тараканы',
		song : "Пойдём на улицу! (2013)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Чайф',
		song : "Про бобра и барабан (2017)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Ночные Снайперы',
		song : "Поговори со мной, Ольга (2012)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Ленинград',
		song : "В Питере — пить (2016)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Animal ДжаZ',
		song : "Здесь и сейчас (2014)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Мураками',
		song : "Нулевой километр (2009)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Кукрыниксы',
		song : "Жизнь бывает разная! (2012)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'АукцЫон',
		song : "Огонь (2011)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Louna',
		song : "Бойцовский клуб (2010)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Машина времени',
		song : "Однажды (2016)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Lumen',
		song : "Дух времени (2012)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Сплин',
		song : "Рай в шалаше (2014)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'RADIO TAPOK',
		song : "Гвардия петра (2023)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'RADIO TAPOK',
		song : "Ночные ведьмы (2020)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'RADIO TAPOK',
		song : "Петропавловск (2023)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'План Ломоносова',
		song : "Мосты (2018)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'План Ломоносова',
		song : "#ялюбовь (2017)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'План Ломоносова',
		song : "Бегом (2012)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Три Дня Дождя',
		song : "Отпускай",
		year : 2022,
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Три Дня Дождя',
		song : "За край",
		year : 2023,
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Три Дня Дождя',
		song : "Где ты",
		year : 2021,
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Молчат дома',
		song : "Звёзды (2019)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'кис-кис',
		song : "лбтд (2019)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'кис-кис',
		song : "мальчик (2019)"
	},
	{
		pack : RU_2010_GR_PACK_3,
		group : '30.02',
		song : "Звёзды в лужах (2014)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'MBAND',
		song : "Она вернётся (2014)"
	},
	{
		pack : RU_2010_GR_PACK_3,
		group : 'Rauf & Faik',
		song : "Детство (2018)"
	},
	{
		pack : RU_2010_GR_PACK_3,
		group : 'RSAC',
		song : "Поезда (ft ELLA) (2018)"
	},
	{
		pack : RU_2010_GR_PACK_3,
		group : 'SLAVA SKRIPKA',
		song : "Бобр (2024)"
	},
	{
		pack : RU_2010_GR_PACK_3,
		group : 'Топлесс',
		song : "Периферия (2021)"
	},
	{
		pack : RU_2010_GR_PACK_3,
		group : 'Мохито',
		song : "Руки прочь (2019)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'ssshhhiiittt!',
		song : "Танцы (2019)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Wildways',
		song : "Километры (2019)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'АлоэВера',
		song : "Георгины (2012)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'АлоэВера',
		song : "Не было (2012)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Ангел НеБес',
		song : "Дайте мне один патрон (2010)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Бригадный Подряд',
		song : "Гитары (2013)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Бригадный Подряд',
		song : "Наливай-ка мама щей (2015)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Бригадный Подряд',
		song : "РивГош (2015)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'КОПЕНGAGEN',
		song : "Утопия (2017)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Мёртвые осы',
		song : "Я буду твоим солнцем (2018)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Ронин',
		song : "Шёпот (2017)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Северный Флот',
		song : "Поднимая знамя (2015)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Северный Флот',
		song : "Стрелы (2013)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Северный Флот',
		song : "Вперёд и вверх (2014)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Сироткин',
		song : "Выше домов (2018)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Сметана Band',
		song : "Конструкторы (2017)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'ТАйМСКВЕР',
		song : "Из вечносолнечного льда (2016)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Ундервуд',
		song : "Платье в Горошек (2011)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Ундервуд',
		song : "Ракеты на Марс (2017)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Яйцы Fаберже',
		song : "Все на футбол! (2014)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Черный Обелиск',
		song : "Стой и смотри (2015)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Сурганова и Оркестр',
		song : "Воздух (2015)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Йорш',
		song : "Андеграунд (2019)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Burito',
		song : "Мама (2015)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Burito',
		song : "Она (2017)",
		ignore : true
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'MBAND',
		song : "Посмотри на меня (2015)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : '2Маши',
		song : "Мама я танцую (2018)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : '5sta Family',
		song : "Тук-тук (2012)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : '5sta Family',
		song : "Зачем (2010)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : "A'Studio",
		song : "Fashion Girl (2010)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : "A'Studio",
		song : "Папа, мама (2013)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : "A'Studio",
		song : "Тик-так (2017)"
	},
	{
		pack : RU_2010_GR_PACK_3,
		group : 'Людмил Огурченко',
		song : "Таити (2024)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'IOWA',
		song : "Невеста (2014)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'IOWA',
		song : "Улыбайся (2012)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'IOWA',
		song : "Простая Песня (2011)"
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Дурной Вкус',
		song : "Пластинки (2018)"
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Сова',
		song : "Гроза (2024)"
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Электрофорез',
		song : "Фейерверк (2024)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Пошлая Молли',
		song : "Супермаркет (2017)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Пошлая Молли',
		song : "CTRL+Zzz (2018)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Пошлая Молли',
		song : "Все хотят меня поцеловать (2018)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'TRITIA',
		song : "Wake (2017)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Винтаж',
		song : "Знак Водолея (2013)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Винтаж',
		song : "Микки (2010)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Винтаж',
		song : "XXI век (2011)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Serebro',
		song : "Между нами любовь (2017)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Serebro',
		song : "Мама Люба (2011)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Serebro',
		song : "Перепутала (2015)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Фабрика',
		song : "Не родись красивой (2017)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Виа Гра',
		song : "У меня появился другой (ft Вахтанг) (2014)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Виа Гра',
		song : "Перемирие (2013)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Artik & Asti',
		song : "Под гипнозом (2019)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Artik & Asti',
		song : "Номер 1 (2017)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Artik & Asti',
		song : "Неделимы (2017)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Пицца',
		song : "Оружие (2012)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Пицца',
		song : "Романс (2016)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Пицца',
		song : "Пятница (2011)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Марсель',
		song : "Туда, где (2010)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Марсель',
		song : "Эта песня для тебя (2011)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Марсель',
		song : "Предубеждение и гордость (2015)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Грибы',
		song : "Копы (2016)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Грибы',
		song : "Велик (2016)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Грибы',
		song : "Тает лёд (2017)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Хлеб',
		song : "Чай, сахар (2013)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Хлеб',
		song : "Шашлындос (2018)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Хлеб',
		song : "Курточка Stone Island (2017)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Обе-Рек',
		song : "Золотая рыбка (2013)"
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Молчат дома',
		song : "Судно (Борис Рыжий) (2018)"
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Сова',
		song : "Сериал (2025)"
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Электрофорез',
		song : "Я ничего не могу с собою сделать (2021)"
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Где Фантом',
		song : "Рельсы (2020)"
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Буерак',
		song : "Спортивные очки (2015)"
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Буерак',
		song : "Страсть к курению (2016)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'FPG',
		song : "Там, где ты есть (2012)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'FPG',
		song : "Стремиться (2014)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Элизиум',
		song : "100% хит (2014)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Элизиум',
		song : "Круглый год (2010)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Элизиум',
		song : "Чёрное знамя (2014)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Мураками',
		song : "Бред (2014)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Мураками',
		song : "Сказка (2011)"
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Перемотка',
		song : "Как тебя покорить (2020)"
	},
	{
		pack : RU_2010_GR_PACK_4,
		group : 'Перемотка',
		song : "Солнце (2021)"
	},
	{
		pack : RU_2010_GR_PACK_2,
		group : 'Торба-на-Круче',
		song : "Друг (2015)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Каспийский Груз',
		song : "Табор уходит в небо (2013)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Каспийский Груз',
		song : "Доедешь — пиши (2014)"
	},
	{
		pack : RU_2010_GR_PACK_1,
		group : 'Burito',
		song : "Мегахит (2016)"
	},
	{
		pack : RU_2010_GR_PACK_3,
		group : 'Рождество',
		song : "Так хочется жить (2010)"
	}
];

let ru_2010_gr_1 =	ru_2010_gr.filter(item => item.pack == 1);
let ru_2010_gr_2 =	ru_2010_gr.filter(item => item.pack == 2);
let ru_2010_gr_3 =	ru_2010_gr.filter(item => item.pack == 3);
let ru_2010_gr_4 =	ru_2010_gr.filter(item => item.pack == 4);

let music = [
	{
		arr: ru_2010_gr,
		lang: 'ru',
		year: '2010',
		type: 'gr',
		packs: [
				{
					arr: ru_2010_gr_1,
					name: 'RU 2010s Groups: Pop'
				},
				{
					arr: ru_2010_gr_2,
					name: 'RU 2010s Groups: Rock'
				},
				{
					arr: ru_2010_gr_4,
					name: 'RU 2010s Groups: Post-Punk'
				},
				{
					arr: ru_2010_gr_3,
					name: 'RU 2010s Groups: One-Hit Wonders'
				}
			]
	}
]

let songs_to_map;
let mapping_result;
function map_songs(){
	back = back_to_current_pack;
	$('.package').hide();
	$('#mirror').hide();
	$('#map').hide();
	$('#package_content').hide();
	$('#sec_15_hist').show();
	$('#mapping_content').show();
	toggleLearn();
	for(var j=0; j < music.length; j++){
		music[j].arr = generateSongIdsWithPrefix(music[j].arr, music[j].lang, 
												music[j].year, music[j].type);
	}
	showMapping(0, "en_2000_gr", "gr");
}

function select_mapping_button(suffix, type){
	$('.gr').attr('src', 'img/chart/gr.png');
	$('.m').attr('src', 'img/chart/m.png');
	$('.f').attr('src', 'img/chart/f.png');
	let selected = 'img/chart/' + type + '_selected.png';
	$('#btn_' + suffix).attr('src', selected);
}

function showMapping(index, suffix, type){
	select_mapping_button(suffix, type);
	mapping_result = '';
	let h1_start = `<h1>`;
	let h1_end = `</h1>`;
	let br = `<br/>`;
	let hr = `<hr/>`;
	for(var j=0; j < music[index].packs.length; j++){
		mapping_result += h1_start + music[index].packs[j].name + h1_end;
		mapping_result += map_songs_format(music[index].packs[j].arr);
		mapping_result += br + hr;
	}
	$('#mapping_content').html(mapping_result);
}

function generateSongIdsWithPrefix(arr, lang, year, type){
	let prefix = lang + '_' + year + '_' + type + '_';
	let audioPath = 'audio/' + lang + '/' + year + '/' + type + '/';
	let imgPath = 'img/' + lang + '/' + year + '/' + type + '/';
	let id;
	for(var i=1; i <= arr.length; i++){
		id = 'Song (' + i + ')';
		arr[i-1].id = prefix + id;
		arr[i-1].audioPath = audioPath + id;
		arr[i-1].imgPath = imgPath + arr[i-1].group;
	}
	return arr;
}

function generateSongIdsByPaths(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
		arr[i-1].audioPath = audioPath + 'Song (' + i + ')';
		arr[i-1].imgPath = imgPath + arr[i-1].song;
	}
	return arr;
}

function generateSongIdsImgGroup(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
		arr[i-1].audioPath = audioPath + 'Song (' + i + ')';
		arr[i-1].imgPath = imgPath + arr[i-1].group;
	}
	return arr;
}

function generatePathsBySongName(arr, audioPath, imgPath){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].audioPath = audioPath + arr[i-1].group;
		arr[i-1].imgPath = imgPath + arr[i-1].song;
	}
	return arr;
}

function map_songs_format(arr){
	arr = arr.filter(song => !song.ignore);
	let h2_start = `<h2 style='margin-bottom: -20px;'>`;
	let h2_end = `</h2>`;
	let h3_start = `<h3 style='font-family: serif; margin-left: 30px;' >`;
	let h3_end = `</h3>`;
	let div_start = `<div>`;
	let div_end = `</div>`;
	let br = `<br/>`;
	//let img_start = `<img width="300" height="300" src="`;
	let img_end = `.jpg" />`;
	let img_play_start = `<img class='pointer onhover' width="30" height="30" src="img/navi/play.png" onclick="playSong('`;
	let img_play_middle = `')" id='`;
	let img_play_end = `'" />`;
	let space = '&nbsp;';
	songs_to_map = arr.sort((a,b) => (a.group > b.group) ? 1 : ((b.group > a.group) ? -1 : 0));
	let curr_group = songs_to_map[0].group;
	//let result = img_start + songs_to_map[0].imgPath + img_end + br
	let result = h2_start + curr_group + ':' + h2_end + h3_start;
	let id;
	for(let i = 0; i < songs_to_map.length; i++){
		id = songs_to_map[i].id.replace(' ', '_').replace('(', '').replace(')', '');
		if(curr_group != songs_to_map[i].group){
			curr_group = songs_to_map[i].group;
			result += h3_end + h2_start + songs_to_map[i].group + ':' + h2_end 
			+ h3_start + songs_to_map[i].song + space
			+ img_play_start + songs_to_map[i].audioPath + "', '" + id
			+ img_play_middle + id + img_play_end + div_end;
		} else {
			result += div_start + songs_to_map[i].song + space
			+ img_play_start + songs_to_map[i].audioPath + "', '" + id 
			+ img_play_middle + id + img_play_end
			+ div_end;
		}
	}
	result += h3_end;
	return result;
}

let last_song_id;
let is_playing = false;
function playSong(audioPath, id){
	if(id == last_song_id){
		if(is_playing){
			audio.pause();
			$('#' + id).attr('src', 'img/navi/play.png');
			is_playing = false;
		} else {
			audio.play();
			$('#' + id).attr('src', 'img/navi/pause.png');
			is_playing = true;
		}
	} else {
		if(audio){
			audio.pause();
		}
		$('#' + last_song_id).attr('src', 'img/navi/play.png');
		last_song_id = id;
		is_playing = true;
		$('#' + id).attr('src', 'img/navi/pause.png');
		audio = new Audio(audioPath + '.mp3');
		audio.play();
	}
}

function getGroupNamesSorted(){
	let group_names = removeDuplicates(songs.map(item=>item.group)).sort();
	return group_names;
}

function showGroupNames(){
	songs_backup = songs;
	let group_names = getGroupNamesSorted();
	
	let tag_1 = `<h3><label class='checkbox-google'><input class='group_item' checked id='group_`;
	let tag_2 = `' type='checkbox' onchange='skipGroup(this,"`;
	let tag_3 = `");'><span class='checkbox-google-switch'></span></label> `;
	let tag_4 =	`</h3>`;
	let result = '';
	for(let i = 0; i < group_names.length; i++){
		result += tag_1 + i + tag_2 + group_names[i].replace("'", "#") + tag_3 + group_names[i] + tag_4;
	}
	$('#package_content').html(result);
	$('#package_content').show();
	toggleLearn();
}

function hide_navi_icons(){
	$('#map').hide();
	$('#mirror').hide();
	$('.settings').hide();
	
	$('#sec_15').show();
	$('#back').show();
}

let gr_package_names = [];
let package_names;

function show_packages(num){
	for(var i=1; i <= num; i++){
		if(package_names[i-1]){
			$('#package_' + i).attr("src", 'img/package/' + package_names[i-1] + ".png");
		} else {
			$('#package_' + i).attr("src", 'img/package/' + i + ".png");
		}
		$('#package_' + i).show();
	}
}

function package_num(num){
	$('#current_pack').show();
	$('#current_pack').attr('src', $('#package_' + num).attr('src'));
	$('.package').hide();
	setPathsByPack(num);
	showGroupNames();
}

function setPaths(artist_type, package_num, genre){
		let songs_str = lang + '_' + year;
			audioPath = 'audio/' + lang + '/' + year + '/';
			imgPath = 'img/' + lang + '/' + year + '/';
		if(genre){
			songs_str += '_' + genre;
			audioPath += genre + '/';
			imgPath += genre + '/';
		}
		if(artist_type){
			songs_str += '_' + artist_type;
			audioPath += artist_type + '/';
			imgPath += artist_type + '/';
		}
		if(package_num){
			songs_str += '_' + package_num;
			audioPath += package_num + '/';
			imgPath += package_num + '/';
		}
		songs = generateSongIds(eval(songs_str));
		answers = songs.map(item=>item.group);
		finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
		$('#total').html(songs.length);
		shuffle(songs);
}

function setPathsByPack(num){
	let arr = generateSongIds(eval(lang + '_' + year + '_' + artist_type));
	songs = arr.filter(song => song.pack == num && !song.ignore);
	songs.forEach(song => {
		song.audioPath = 'audio/' + lang + '/' + year + '/' + artist_type + '/' + song.id;
		song.imgPath = 'img/' + lang + '/' + year + '/' + artist_type + '/' + song.group;
	});
	finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
	$('#total').html(songs.length);
	shuffle(songs);
}
	
function setMusicalAlphabet(){
	let result = [];
	let arr = generateSongIds(eval(lang + '_' + year + '_gr'));
	let arr_pack;
	audioPath = 'audio/' + lang + '/' + year + '/gr/';
	imgPath = 'img/' + lang + '/' + year + '/gr/';
	for(let i = 1; i <= gr_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Группа', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	arr = generateSongIds(eval(lang + '_' + year + '_m'));
	audioPath = 'audio/' + lang + '/' + year + '/m/';
	imgPath = 'img/' + lang + '/' + year + '/m/';
	for(let i = 1; i <= m_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Исполнитель', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	arr = generateSongIds(eval(lang + '_' + year + '_f'));
	audioPath = 'audio/' + lang + '/' + year + '/f/';
	imgPath = 'img/' + lang + '/' + year + '/f/';
	for(let i = 1; i <= f_packages; i++){
		arr_pack = arr.filter(song => song.pack == i);
		arr_pack = setMusicalAlphabetPack(arr_pack, 'Исполнительница', audioPath, imgPath);
		shuffle(arr_pack);
		result.push(arr_pack.slice(0, 7));
	}
	result = result.flat();
	shuffle(result);
	songs = result.slice(0, 20);
	answers = songs.map(item=>item.group);
	finalMessage = ' Ура! Вы освоили "Дискотеку ' + year + '-х"!';
	$('#total').html(songs.length);
	showGroupNames();
}
	
function setMusicalAlphabetPack(arr, type, audioPath, imgPath){
	shuffle(arr);
	arr = arr.sort((a,b) => (a.group > b.group) ? 1 : ((b.group > a.group) ? -1 : 0));
	let group = arr[0].group;
	let result = [];
	result.push(arr[0]);
	for(let i = 1; i < arr.length; i++){
		if(group == arr[i].group){
			continue;
		} else {
			group = arr[i].group;
			result.push(arr[i]);
		}
	}
	result.forEach(song => {
		song.letter = Array.from(song.group)[0];
		song.type = type;
		song.audioPath = audioPath + song.id;
		song.imgPath = imgPath + song.group;
	});
	return result;
}

function generateSongIds(arr){
	for(var i=1; i <= arr.length; i++){
		arr[i-1].id = 'Song (' + i + ')';
	}
	return arr;
}

let back;
let expressMode = false;
let generateSongs;
let generateArr;
let generateAudioPath;
let generateImgPath;

function setup(){
	lang = 'ru';
	year = '2010';
	artist_type = 'gr';
	modeToggle = toggleArtist;
	setMedia = setAudio;
	rightAnswer = rightAnswer_RU;
	count_time();
	package_names = ru_2010_gr_icon;
	show_packages(package_names.length);
	document.body.scrollTop = document.documentElement.scrollTop = 0;
	useUrlParam();
}

let pack_num;
let year_url = 'https://sunquiz.netlify.app/2010';

function useUrlParam() {
	var url_string = window.location.href; 
	var url = new URL(url_string);
	pack_num = url.searchParams.get("pack");
	if(pack_num){
		package_num(pack_num);
	}
	back = back_to_browser;
}

function back_to_browser(){
	window.location.href = year_url;
}

function back_to_current_pack(){
	back = back_to_browser;
	$('#mapping_content').hide();
	$('#sec_15_hist').hide();
	song_stop();
	$('#map').show();
	package_num(pack_num);
}

function song_stop() {
	if(audio){
		audio.pause();
		audio = null;
	}
}