<?php
declare(strict_types=1);

// Sabit yerel model. İstemciden sunucu adresi, anahtar veya sistem mesajı alınmaz.
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
function finishChat(array $data, int $status=200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}
if (!in_array($_SERVER['REMOTE_ADDR'] ?? '', ['127.0.0.1','::1'], true)
    || ($_SERVER['HTTP_X_NEXUS_CHAT'] ?? '') !== '1') {
    finishChat(['error'=>'local_only'],403);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST' ||
    !str_starts_with(strtolower($_SERVER['CONTENT_TYPE'] ?? ''), 'application/json')) {
    finishChat(['error'=>'request'],400);
}
$input=json_decode(file_get_contents('php://input',false,null,0,32768),true);
$characters=[
    'Kaan. Esprili ve meraklısın, bilgisayar dergileri ve oyun CD’leri topluyorsun. Mahallede basket oynuyorsun.',
    'Selin. Vapurda kısa filmler çekiyor ve arkadaşlarının fotoğraflarını bir albümde topluyorsun. Sakin, içten ve gözlemcisin.',
    'Deniz. Mezuniyet gecesini düzenliyorsun, okul orkestrasında gitar çalıyorsun. Canlı, cesaret verici ve sosyalsin.'
];
$id=$input['person']??null;
$history=$input['history']??null;
if (!is_int($id) || !isset($characters[$id]) || !is_array($history) || count($history)<1 || count($history)>14) {
    finishChat(['error'=>'conversation'],400);
}
$prompt="Sen ".$characters[$id]." İstanbul'da 1999 yılında bir okul arkadaşınla mesajlaşıyorsun. "
    ."Son mesaja doğrudan cevap ver. Sanki yakın bir arkadaşına yazıyormuşsun gibi doğal Türkçe konuş. Kısa yaz, en fazla iki cümle. Arkadaşının anlattıklarını hatırla. "
    ."Sadece mesajını yaz. İsim, konuşma etiketi veya URL ekleme.";
$messages=[['role'=>'system','content'=>$prompt]];
$turns=[];
foreach($history as $m){
    if(!is_array($m)||!is_bool($m['mine']??null)||!is_string($m['text']??null)||strlen($m['text'])>1800)finishChat(['error'=>'message'],400);
    $s=trim(str_replace(['<|','|>'], '', $m['text']));
    if($s==='')continue;
    $role=$m['mine']?'user':'assistant';
    $last=count($turns)-1;
    if($last>=0 && $turns[$last]['role']===$role)$turns[$last]['content'].="\n".$s;
    else $turns[]=['role'=>$role,'content'=>$s];
}
if(!$turns || end($turns)['role']!=='user')finishChat(['error'=>'empty'],400);
$budget=2700;
$recent=[];
foreach(array_reverse($turns) as $turn){
    if(strlen($turn['content'])>$budget){
        if(!$recent)$recent[]=['role'=>'user','content'=>end($history)['text']];
        break;
    }
    $budget-=strlen($turn['content']);
    $recent[]=$turn;
}
if($recent && end($recent)['role']==='assistant'){
    $messages[]=['role'=>'user','content'=>'Selam!'];
}
$messages=array_merge($messages,array_reverse($recent));
$keyPath=getenv('NEXUS_KEY_FILE') ?: sys_get_temp_dir().'/nexus-ox-local-qwen6.token';
$key=trim((string)@file_get_contents($keyPath));
if(!preg_match('/^[a-f0-9]{32,96}$/D',$key))finishChat(['error'=>'offline'],503);
$port=(int)(getenv('NEXUS_AI_PORT') ?: 18742);
$options=['model'=>'nexus-sohbet','messages'=>$messages,'temperature'=>0.4,'top_p'=>0.85,
    'max_tokens'=>96,'stream'=>false,'chat_template_kwargs'=>['enable_thinking'=>false]];
$context=stream_context_create(['http'=>[
    'method'=>'POST','timeout'=>42,'follow_location'=>0,'ignore_errors'=>true,
    'header'=>"Content-Type: application/json\r\nAuthorization: Bearer ".$key."\r\nConnection: close\r\n",
    'content'=>json_encode($options, JSON_UNESCAPED_UNICODE)
]]);
$response=@file_get_contents('http://127.0.0.1:'.$port.'/v1/chat/completions',false,$context,0,32768);
$result=$response?json_decode($response,true):null;
$choice=$result['choices'][0]??[];
$answer=trim($choice['message']['content']??'');
$answer=trim(preg_replace('/^(?:Kaan|Selin|Deniz)\s*:\s*/iu','',$answer));
if(!$answer)finishChat(['error'=>'offline'],503);
if(($choice['finish_reason']??'')==='length' && preg_match('/^(.+[.!?])/us',$answer,$match))$answer=$match[1];
finishChat(['text'=>$answer]);
