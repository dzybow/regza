document.addEventListener('DOMContentLoaded', () => {
    const numFields = ['inn_kpp', 'ogrn'];
    numFields.forEach(id => {
        const el = document.getElementById(id);
        if(el) {
            el.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '');
            });
        }
    });

    populateMultiSelect('activity', 'btn_activity',  APP_DATA.activities);
    populateSingleSelect('uncertainty_select', APP_DATA.uncertainty);
    populateMultiSelect('opts_group', 'btn_group', APP_DATA.objectGroups);
    populateMultiSelect('opts_ind', 'btn_ind', APP_DATA.indicators);
    populateMultiSelect('opts_nd', 'btn_nd', APP_DATA.methodologies);
    populateMultiSelect('opts_snd', 'btn_snd', APP_DATA.samplingND);

});

function populateSingleSelect(id, dataArray) {
    const sel = document.getElementById(id);
    if (!sel) return;
    dataArray.forEach(item => {
        const opt = document.createElement('option');
        opt.value = item;
        opt.textContent = item;
        sel.appendChild(opt);
    });
}

function clearField(id, type, btnId) {
    if (type === 'text' || type === 'date') {
        document.getElementById(id).value = '';
    } else if (type === 'select') {
        document.getElementById(id).selectedIndex = 0;
    } else if (type === 'multi') {
        document.querySelectorAll('#' + id + ' input[type="checkbox"]').forEach(cb => cb.checked = false);
        updateBtnText(id, btnId);
        if (id === 'opts_ind') {
            updateDependentMethods();
        }
    }
}

function populateMultiSelect(containerId, btnId, dataArray) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    let html = `
        <div class="multiselect-header-sticky">
            <div style="display:flex; justify-content:space-between; align-items:center;">
                <b style="color:#1a73e8;">ПОИСК</b>
                <button type="button" class="btn-done" onclick="closeSelect('${containerId}', '${btnId}')">Готово</button>
            </div>
            <input type="text" class="search-input" placeholder="Начните вводить..." oninput="filterOptions(this, '${containerId}')">
        </div>
    `;
    
    dataArray.forEach(item => {
        html += `<label class="opt-label"><input type="checkbox" value="${item}" onchange="handleSelectionChange('${containerId}')"> <span>${item}</span></label>`;
    });
    container.innerHTML = html;
}

function handleSelectionChange(containerId) {
    if (containerId === 'opts_ind') {
        updateDependentMethods();
    }
}

function updateDependentMethods() {
    const selectedIndicators = Array.from(document.querySelectorAll('#opts_ind input:checked')).map(i => i.value);
    let allowedMethods = new Set();
    let hasMapping = false;

    selectedIndicators.forEach(ind => {
        if (typeof APP_MAPPING !== 'undefined' && APP_MAPPING[ind]) {
            APP_MAPPING[ind].forEach(m => allowedMethods.add(m));
            hasMapping = true;
        }
    });

    const methodLabels = document.querySelectorAll('#opts_nd .opt-label');
    methodLabels.forEach(label => {
        const checkbox = label.querySelector('input');
        const methodValue = checkbox.value;
        if (hasMapping && !allowedMethods.has(methodValue)) {
            checkbox.checked = false; 
        }
    });
    
    updateBtnText('opts_nd', 'btn_nd');
    const searchInput = document.querySelector('#opts_nd .search-input');
    if (searchInput) filterOptions(searchInput, 'opts_nd');
}

function filterOptions(input, containerId) {
    const filter = input.value.toLowerCase();
    const labels = document.getElementById(containerId).querySelectorAll('.opt-label');
    
    let allowedMethods = null;
    if (containerId === 'opts_nd' && typeof APP_MAPPING !== 'undefined') {
        const selectedIndicators = Array.from(document.querySelectorAll('#opts_ind input:checked')).map(i => i.value);
        let hasMapping = false;
        let methodsSet = new Set();
        selectedIndicators.forEach(ind => {
            if (APP_MAPPING[ind]) {
                APP_MAPPING[ind].forEach(m => methodsSet.add(m));
                hasMapping = true;
            }
        });
        if (hasMapping) {
            allowedMethods = methodsSet;
        }
    }

    labels.forEach(label => {
        const text = label.textContent.toLowerCase();
        const value = label.querySelector('input').value;
        let isMatch = text.includes(filter);
        
        if (allowedMethods !== null && !allowedMethods.has(value)) {
            isMatch = false;
        }
        
        label.style.display = isMatch ? 'flex' : 'none';
    });
}

function toggleSelect(id) {
    const el = document.getElementById(id);
    const all = document.querySelectorAll('.multiselect-options');
    all.forEach(o => { if(o.id !== id) o.style.display = 'none'; });
    el.style.display = el.style.display === 'block' ? 'none' : 'block';
}

function closeSelect(id, btnId) {
    document.getElementById(id).style.display = 'none';
    updateBtnText(id, btnId);
}

function updateBtnText(parentId, btnId) {
    const checked = Array.from(document.querySelectorAll(`#${parentId} input:checked`)).map(i => i.value);
    const btn = document.getElementById(btnId);
    btn.innerHTML = checked.length > 0 ? `<b>Выбрано:</b> ${checked.join(', ')} <span>▼</span>` : `Выберите варианты... <span>▼</span>`;
}

function formatDate(dateString) {
    if (!dateString) return '—';
    const parts = dateString.split('-');
    return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : dateString;
}

function createDoc(action) {
    const form = document.getElementById('mainForm');
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }
    
    const getV = (id) => {
        const el = document.getElementById(id);
        const val = el ? el.value.trim() : '';
        return val ? `<u>${val}</u>` : '—';
    };

    const getC_Plain = (id) => {
        const el = document.getElementById(id);
        return (el && el.checked) ? "☑" : "☐";
    };

    const getMulti_Plain = (parentId) => {
        const checked = Array.from(document.querySelectorAll(`#${parentId} input:checked`)).map(i => i.value);
        return checked.join(', ') || '—';
    };

    const ind_checked = Array.from(document.querySelectorAll('input[name="ind_type"]:checked')).map(i => i.value);
    const ind_val = `<b><u>${ind_checked.join(', ') || '—'}</u></b>`;
    
    const d = new Date();
    const todayStr = `${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}.${d.getFullYear()}`;

    const content = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
        <meta charset="utf-8">
        <title>Заявление на проведение отбора проб, лабораторных и инструментальных исследований (испытаний), измерений</title>
        <style>
            /* CSS to hide browser headers and footers */
            @page { size: A4; margin: 0; }
            body { margin: 0; padding: 0; font-family: "Times New Roman", serif; font-size: 11pt; line-height: 1.0; }
            
            /* Add margins inside the content instead of @page to avoid cutoff but hide headers */
            .page-wrapper { 
                position: relative; 
                width: 100%; 
                height: 29.7cm; 
                padding: 1.5cm 1.5cm 1cm 1.5cm;
                box-sizing: border-box;
                page-break-after: always; 
            }
            .header-block { margin-left: 9cm; text-align: left; line-height: 1.0; }
            .center { text-align: center; }
            .bold { font-weight: bold; }
            .small-text { font-size: 8pt; line-height: 1; margin-top: 2px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; line-height: 1.0; table-layout: fixed; }
            td, th { border: 1px solid black; padding: 4px; text-align: center; font-size: 9pt; word-break: break-word; }
            th { font-weight: bold; background: #f2f2f2; }
            .footer { position: absolute; bottom: 1cm; left: 1.5cm; right: 1.5cm; display: flex; justify-content: space-between; align-items: flex-end; }
            .mp-circle { display: inline-flex; width: 1cm; height: 1cm; border: 1px solid black; border-radius: 50%; align-items: center; justify-content: center; font-size: 8pt; font-weight: bold; margin-left: 10px; vertical-align: middle; }
            .line-full { border-top: 1px solid black; width: 100%; margin-top: 10px; }
            u { text-decoration: underline; }
            p { margin: 6px 0; }
        </style>
    </head>
    <body>
        <div class="page-wrapper">
            <div style="text-align: right;"><p class="bold">Ф1 ДП 03.00.09</p></div>
            <div class="header-block">
                <p>Главному врачу</p>
                <p>Армавирского филиала</p>
                <p>ФБУЗ "Центр гигиены и эпидемиологии</p>
                <p>в Краснодарском крае"</p>
                <p>Ручкину В.А.</p>
            </div>
            <br>
            <div class="center"><p class="bold">Заявление на проведение отбора проб, лабораторных и инструментальных исследований (испытаний), измерений №${getV('regnom')} от <u>${todayStr}</u></p></div>
            <br>
            <p><b>Заявитель:</b> ${getV('applicant')}</p>
            <div class="center small-text">(наименование юридического лица, Ф.И.О. индивидуального предпринимателя)</div>
            <p>В лице: ${getV('representative')}</p>
            <div class="center small-text">(Ф.И.О. и должность руководителя)</div>
            <p>Юридический адрес (для физических лиц – регистрация по месту жительства): ${getV('legal_addr')}</p>
            <p>Фактический адрес: ${getV('actual_addr')}</p>
            <p>ИНН/КПП (для юридических лиц и индивидуальных предпринимателей): ${getV('inn_kpp')}</p>
            <p>ОГРН/ОГРН ИП: ${getV('ogrn')}</p>
            <p>Номер телефона, факса, адрес электронной почты: ${getV('contacts')}</p>
            <p>Объект: <u>${document.getElementById('object_name').value}</u></p>
            <p>Вид деятельности, осуществляемой на объекте: <u>${getMulti_Plain('activity')}</u></p>
            <p>Типы показателей: ${ind_val}</p>
            <p>Адрес отбора проб/проведения измерений: ${getV('sampling_addr')}</p>
            <p>Цель проведения исследования: <u>${document.getElementById('cel').value}${document.getElementById('pricel').value}</u></p>
            <p><b>Прошу</b> провести отбор проб и лабораторные и инструментальные исследования, измерения, испытания: ${document.getElementById('sampling_date').value ? '<u>' + formatDate(document.getElementById('sampling_date').value) + '</u>' : '—'}</p>
            <p><b>Прошу</b> провести работу: <u>${document.getElementById('urgency').value}</u></p>
            <p><b>Заявитель обязуется</b> оплатить все расходы за проведение лабораторных и инструментальных исследований, измерений, испытаний</p>
            <p><b>Заявитель поручает</b> выполнять все действия от имени Заявителя, связанные с проведением лабораторных и инструментальных исследований, измерений, испытаний: ${getV('attorney')}</p>
            <p>____________________________________________________________________________________________</p>
            <p>____________________________________________________________________________________________</p>
            <div class="center small-text">наименование организации; ФИО и паспортные данные поверенного</div>
            <br>
            <p><span class="bold"><b>К заявлению прилагаются документы:</b></span> <br>-копия доверенности представителя хозяйствующего субъекта.</p>
            <div class="footer">
                <div style="text-align: left;"><p>Подпись: ____________________ <span class="mp-circle">МП</span></p></div>
                <div style="text-align: right;"><p>Дата: <u>${todayStr}</u></p></div>
            </div>
        </div>

        <div class="page-wrapper">
            <div style="text-align: right;"><p class="bold">Ф2 ДП 03.00.09</p></div>
            <div class="center"><p class="bold">Приложение к заявлению №${getV('regnom')} от <u>${todayStr}</u></p></div>
            <br>
            <p>${getC_Plain('check_delivery')} Отбор и доставка осуществляется заявителем</p>
            <p>Заказчик уведомлен о рисках получения недостоверных результатов исследований в связи с отсутствием уверенности в правильности проведения отбора проб и условий доставки.</p>
            <p>${getC_Plain('check_confid')} ИЛЦ обязуется обеспечивать конфиденциальность сведений, касающихся предмета договора, хода его исполнения и полученных результатов.</p>
            <p>Заказчик уведомлен о том, что ИЛЦ вправе раскрывать конфиденциальную информацию в случае возникновения риска угрозы жизни и здоровья людей (№ 52-ФЗ) и согласен на передачу данных в ФГИС Росаккредитации в соответствии с требованиями приказа Минэкономразвития РФ от 24.10.2020 г. № 704</p>
            <p>${getC_Plain('check_methods_req')} Для проведения отбора проб и испытаний (измерений) образцов (проб, объектов) прошу использовать методы:</p>
            <table>
                <thead><tr><th>Группа объектов исследования</th><th>Определяемые показатели</th><th>Методика выполнения испытания (НД)</th><th>Погрешность/неопределенность метода</th><th>НД на метод отбора проб (его необходимость)</th><th>Сроки проведения испытаний</th></tr></thead>
                <tbody><tr>
                    <td>${getMulti_Plain('opts_group')}</td>
                    <td>${getMulti_Plain('opts_ind')}</td>
                    <td>${getMulti_Plain('opts_nd')}</td>
                    <td>${document.getElementById('uncertainty_select').value}</td>
                    <td>${getMulti_Plain('opts_snd')}</td>
                    <td>${formatDate(document.getElementById('m_deadline').value)}</td>
                </tr></tbody>
            </table>
            <br>
            <p>${getC_Plain('check_ilc_choice')} Оставляю право выбора оптимального метода отбора, методик испытаний (измерений) образцов (проб, объектов) и сроков исполнения за ИЛЦ</p>
            <p>Заявитель ознакомлен с областью аккредитации, методами испытания и методиками</p>
            <p>Заявитель оповещен о том, что испытания будут проводиться в соответствии с областью аккредитации или вне области аккредитации <small>(нужное подчеркнуть)</small></p>
            <br>
            <p>${getC_Plain('check_send_prot')} Прошу отправить протокол испытаний по электронной почте, указанной в заявлении</p>
            <p>Заявитель обязуется:<br>- обеспечить доступ на объект для проведения измерений;<br>- создать условия для отбора проб (образцов);<br>- предоставить все необходимые образцы (пробы) для проведения лабораторных испытаний;</p>
            <p>Заявитель оповещен о том, что образцы продукции не хранятся и возврату не подлежат;</p>
            <p>Порядок возрата проб (при необходимости)_________________________</p>
            <br>
            <p>${getC_Plain('check_subcontract')} Оставляю право привлечения и выбора субподрядных организаций за ИЛЦ ${document.getElementById('sub_info').value || '—'}</p>
            <div class="line-full"></div>
            <div class="center" style="font-size:10pt;">виды субподрядных работ</div>
            <br>
            <p class="small-text">Я своей волей и в своем интересе выражаю согласие на обработку Армавирскому филиалу ФБУЗ «Центр гигиены и эпидемиологии в Краснодарском крае», находящимся по адресу: г. Армавир, ул. Ленина, 26 (далее – Оператор) моих персональных данных, указанных мною в настоящем заявлении и (или) ставших известными оператору в результате исполнения настоящего заявления, совершаемую с использованием средств автоматизации или без использования таких средств, включая сбор, запись, систематизацию, накопление, хранение, уточнение (обновление, изменение), извлечение, использование, передачу (предоставление), обезличивание, блокирование, удаление, уничтожение в целях осуществления Оператором деятельности в соответствии с Уставом.</p>
            <br>
            <div class="line-full"></div>
            <div class="center" style="font-size:10pt;">(подпись, ФИО полностью)</div>
            <p>Информирование Заказчика в случае возникновения форс-мажорных обстоятельств</p>
            <p style="text-align: left;"><p>Дата: ___________ </p>
            <p style="text-align: right;"><p>Ответственный специалист__________________</p>
            </div>
        </div>

        <div class="page-wrapper">
            <div style="text-align: right;"><p class="bold">Ф10 ДП 03.00.09</p></div>
            <div class="center"><p class="bold">Чек-лист анализа заявления на проведение испытаний/измерений</p></div>
            <div class="center"><p><b>Заявление №${getV('regnom')} от <u>${todayStr}</u></b></p></div>
            <br>
            <p>▢ Корректно указаны реквизиты Заявителя;</p>
            <br>
            <p>▢ В Заявлении чётко указаны группа объектов испытаний/измерений, согласованы определяемые показатели, нормативные документы на проведение испытаний/измерений и отбора проб (образцов)</p>
            <br>
            <p>▢ Установленные требования к срокам выполнения испытаний/измерений реалистичны;</p>
            <br>
            <p>▢ Методики на проведение испытаний/измерений, отбор проб (образцов) входят в ОА, актуальны;</p>
            <br>
            <p>▢ ИЛЦ располагает необходимым оборудованием для отбора и проведения испытаний/измерений, реактивами и расходными материалами, СИ поверено, ИО аттестовано;</p>
            <br>
            <p>▢ ИЛЦ располагает компетентным персоналом для проведения испытаний/измерений, отбора проб (образцов);</p>
            <br>
            <p>▢ С Заявителем согласованы условия хранения и возврата проб (образцов);</p>
            <br>
            <p>▢ С Заявителем согласована полная или частичная передача работ субподрядчику.</p>
            <br>
            <p>Примечания___________________________________________________________________________<br>_____________________________________________________________________________________</p>
            <br>
            <p><b>Итоговое решение:</b></p>
            <p>▢ Заявление принято</p>
            <br>
            <p>▢ Заявление отклонено</p>
            <br>
            <p><u>Заведующий ОПП</u>______________<u>Л.В. Никитина</u></p>
            <p class="small-text">должность, подпись, ФИО</p>
                        
        </div>

        <div class="page-wrapper">
            <div style="text-align: right;"><p class="bold">Ф5 ДП 03.00.09</p></div>
            <div class="center"><p class="bold">План отбора образцов (проб)/измерений<br>согласно заявлению № ${getV('regnom')} от <u>${todayStr}</u></p></div>
            <br>
            <p><b>Объект, его фактический адрес, ФИО представителя Заказчика и телефон для связи:</b> <u>${document.getElementById('object_name').value}, ${getV('sampling_addr')}, ${getV('representative')}, ${getV('contacts')}</u></p>
            <p><b>Тип объектов отбора проб/измерений:</b> <u>${getMulti_Plain('opts_group')}, ${document.getElementById('prob_name').value || '—'}</u></p>
            <p><b>Определяемые показатели:</b> <u>${getMulti_Plain('opts_ind')}</u></p>
            <p><b>▢ НД на метод отбора проб/измерения есть в ОА, актуализирован</b> <u>${getMulti_Plain('opts_snd')}</u></p>
            <p><b>Объем/масса/количество пробы, необходимой для отбора</b> <u<не менее</u>________________________________________</p>
            <p><b>▢ Для доставки проб необходимо соблюдение условий</b> <i>(нужное подчеркнуть)</i>:<br>В соответствии с НД на продукцию / Без особых условий / В стерильных биксах / Переносной холодильник<br>В светонепроницаемой таре  / Переносной холодильник -18℃ / При температуре от +6° С до +24℃<br>термоконтейнер / термоконтейнер от +2℃ до +10℃ / термоконтейнер от + 2℃ до + 5℃<br>термоконтейнер от +6℃ до +10℃ / термоконтейнер с хладоэлементами</p>
            <br>
            <p><b>▢ Для отбора необходимо оборудование, проведена проверка работоспособности</b> <i>(нужное подчеркнуть)</i><br>Бур почвенный / Дночерпатель штанговый / Емкость из нержавеющей стали / Ковш  (1л) /  Совок<br>Ковшик-пробоотборник для жидких молочных продуктов / Пробоотборник  молока / Щуп мешочный / Пробоотборник пищевой для зерна ручной многоуровневый / Пробоотборник пищевой для меда незакристаллизованного / Щуп для сыра и сливочного масла / Система пробоотборная СП / Щуп амбарный складской  цилиндрического типа / Эмалированное ведро / Термогигрометр / Термометр ртутный / Термометр инфракрасный / Термометр складской</p>
            <br>
            <p><b>Дата передачи специалистам МЛ информации при необходимости подготовки посуды для микробиологических испытаний</b> <u>${todayStr}</u></p>
            <br>
            <p><b>Требуемые условия окружающей среды на месте отбора/измерения</b>_______________________________<br>____________________________________________________________________________________________</p>
            <p><b>Критерии выбора точек отбора / измерения </b> <i>(при необходимости)</i>__________________________________<br>____________________________________________________________________________________________</p>
            <p><b>Схема отбора / измерения </b> <i>(при необходимости)</i>__________________________________________________<br>____________________________________________________________________________________________</p>
            <p><b>Способ консервации проб</b> <i>(при необходимости)</i>__________________________________________________<br>____________________________________________________________________________________________</p>
            <p><b>Дополнительные сведения</b>____________________________________________________________________<br>____________________________________________________________________________________________</p>
            <br>           
            <p><b>Планируемые сроки отбора проб / измерений</b> до ${document.getElementById('sampling_date').value ? '<u>' + formatDate(document.getElementById('sampling_date').value) + '</u>' : '—'}</p>
            <p><b>Необходимые сроки доставки проб в ИЛЦ с момента отбора</b>______________________________________</p>
            <p><b>Фактическая дата и время выезда на объект</b>____________________________________________________</p>
            <p><b>ФИО, подпись лица, назначенного для отбора/измерения</b>_________________________________________</p>
            <br>
            <p><u>Заведующий ОПП</u>______________<u>Л.В. Никитина</u></p>
            <p class="small-text">должность, подпись, ФИО</p>
            <br>
            <p>Дата составления плана: <u>${todayStr}</u></p>
            
        </div>
    </body></html>`;

    if (action === 'print') {
        const printWindow = window.open('', '_blank');
        printWindow.document.write(content);
        printWindow.document.close();
        printWindow.focus();
        setTimeout(() => { printWindow.print(); printWindow.close(); }, 700);
    } else if (action === 'doc') {
        const blob = new Blob(['\ufeff', content], { type: 'application/msword' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Заявление_ИЛЦ.doc';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
}