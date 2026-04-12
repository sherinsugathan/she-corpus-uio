//  main --  Main code for webcli
// Author:  sshehan, plolasluz, luzs &#60;s.luz@ed.ac.uk&#62;
// Version $Id: $
var currentData;
var currentKeyword;
var sortpos = "filename";
var headersfetched = false;
var headermap = {};
var sentencemap = {};
var concrdance = "";
var isSectionedHeader = true;
var filterStopwords = false;
var removedViaMetafacet = new Set();
var toberemovedViaMetafacet = new Set();
var removedViaDelete = new Set();
var removedViaMosaic = new Set();
var indextoremove = [];
var mosaicIndextoremove = new Set();
var sortClick = false;
var subcorpatts = [];
var subcorpattsLabels = [];
var subcorpenabled = false;
var socket;
var sort1pos = "filename";
var sort2pos = "filename";
var sort3pos = "filename";

var totalNumTokens = 10;

var fn2imageMap = new Map(); //key:filename = value:[imgurl,pos]
var markdowSelect = "no";

var filepath = ""
var extractpos = "";
var cline = "";
var extractsection = "";
var Mosaicword = "";
hidmetafacetsel = false;
var fdata = "";

var punctuationRegex = /[.,\/#!“$%\^&\*;?:\-{}\]\[\"'\'=_\>`\‘\"~\<(’)”—…–■]/g;
var punctuationRegex2 = /[.,\/#!“$%\^&\*;?:\-{}\]\[\"'\'=_`\‘\"~(’)”—…–]/g;
var punctuationRegex3 = /([.,\/#!“$%\^&\*;?:\-{}\]\[\"'\'=_`\‘\"~(’)”—…–]*,)/gm;

var oldRects = null;

var selectHtml = "<div class=\"col-md-3 form-group border rounded \"><label for=\"theclassSelect\">titleText</label><div class=\"col-auto\"  ><select class=\"form-select theclass\"  style=\"overflow-x:scroll;\" id=\"theclassSelect\"  onchange=\"updateTextBox()\" size=\"10\" multiple aria-label=\"size 10 select theclass\"></select> <div class=\"form-check\">" +
        "<input class=\"form-check-input\" type=\"checkbox\" onclick='checkboxClick()' value=\"\" id=\"theclassChecked\">" +
        "<label class=\"form-check-label\" for=\"theclassChecked\">exclude</label></div><div class=\"dropdown\">" +
        " <button class=\"btn btn-secondary dropdown-toggle btn-secondary p-2 btn-xs\" type=\"button\" id=\"theclassdropper\"  data-bs-toggle=\"dropdown\" data-bs-display=\"static\" aria-expanded=\"false\">" +
        "                                And" +
        "                              </button>" +
        "                              <ul class=\"dropdown-menu\" aria-labelledby=\"theclassdropper\">" +
        "                                <li><button class=\"dropdown-item\" type=\"button\" onclick='dropdownclick(\"Or\",\"theclassdropper\")'>Or</button></li>" +
        "                                <li><button class=\"dropdown-item\" type=\"button\" onclick='dropdownclick(\"And\",\"theclassdropper\")'>And</button></li>" +
        "                              </ul>" +
        "                            </div></div></div>";
var optionHtml = "<option value=\"opVal\">opVal</option>";
var subTextHtml = " <label for=\"supcorptextbox\">Text Query</label><textarea class=\"border rounded form-control text-wrap\" id=\"supcorptextbox\"  type=\"text\"  style=\"width: 45rem;height: 20rem;margin:13px\"></textarea>";

var initselectvalue = document.getElementById("corpusSelect").value;
var loadedSuborpusList = "Select a Subcorpora";
var openSubcorpusDB = "Select a Subcorpora";
var current_list_of_subcorpora = [];



fetchSubcorpusAttributesd(initselectvalue);

document.getElementById('searchform').addEventListener('submit', function (e) {
    submitKeyword('keyword');
    e.preventDefault();
}, false);

async function checkSwitch()
{
    var checkbox = document.getElementById('flexSwitchStopword');
    if (checkbox.checked !== true)
    {
        sentencemap = [];
        filterStopwords = false;
        setTimeout(await redrawMosaic(), 10);
    } 
    else 
    {
        filterStopwords = true;
        setTimeout(await redrawMosaic(), 10);
    }
}

function showImage(elemId, imgSrc) {
    const elem = document.getElementById(elemId);
    const popImage = new Image(200, 200);
    popImage.src = imgSrc;
    popImage.style.position = "absolute";
    popImage.style.zIndex = "1";
    elem.appendChild(popImage);
}
function hideImage(elemId) {
    const elem = document.getElementById(elemId);
    elem.removeChild(elem.lastChild);
}


function ProcessMosaicClick(pos, wordpos) {
    highlightWord(pos, wordpos);
    sort(pos);
}

function checkboxClick() {
    updateTextBox();
}

function activateSubcorpus() {
    subcorpenabled = true;
}


function clearSubcorpus() {
    document.getElementById("supcorptextbox").value = "";
    let corp = document.getElementById("corpusSelect").value;
    fetchSubcorpusAttributesd(corp);
    var el = document.getElementById("corpusSelect");
    var text = el.options[el.selectedIndex].innerHTML;
    document.getElementById("corpLabel").innerHTML = text;
}

function saveSubcorpus(key, value) {
    // localStorage.clear()
    subcorpenabled = true;
    let queryString = "";
    queryString = document.getElementById("supcorptextbox").value;
    let corp = document.getElementById("NamedSubcorpus").value;
    var filename = openSubcorpusDB;
    let outStr = "";
    // console.log(loadedSuborpusList)
    current_list_of_subcorpora.push("{\"corpus\":\"" + document.getElementById("corpLabel").innerHTML + "\", \"name\":\"" + "MODNLP_" + corp + "\",  \"query\":\"" + queryString + "\"}");
    for (const subcorporaKey in current_list_of_subcorpora) {
        outstr = current_list_of_subcorpora[subcorporaKey] + "\n";
    }
    let element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(outstr));
    element.setAttribute('download', corp);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    localStorage.setItem("MODNLP_" + corp, queryString);
    updateSubcorpDropdown(corp);
    corpusStatsModel();
    submitKeyword("keyword");

}

async function loadSubcorpus() {
    subcorpenabled = true;
    // let button = document.getElementById("loadSubcorpus").innerHTML ;
    let corp = document.getElementById("NamedSubcorpus").value;
    let dropdownUL = document.getElementById("subcorporaDropdownUL");
    // button.innerHTML = corp
    let files = [];
    current_list_of_subcorpora = [];
    let input = document.createElement('input');
    input.type = 'file';
    input.onchange = _ => {
        // you can use this method to get file and perform respective operations
        files = Array.from(input.files);
        openSubcorpusDB = files[0].name;
        let subcorpFilePromise = files[0].text();
        subcorpFilePromise.then(function (result) {
            loadedSuborpusList = result;
            let subcorporaObjects = result.split("\n");
            var idx = 0;
            current_list_of_subcorpora.push(subcorporaObjects[idx])

            let item = JSON.parse(subcorporaObjects[idx])
            var subcorpQueryBox = document.getElementById("supcorptextbox");
            let querystr = item["query"].replaceAll("%27", "\"").replaceAll("%20", " ").replaceAll("%2E", ".").replaceAll("%5F", "_");
            subcorpQueryBox.innerHTML = querystr;
            var button = document.createElement('button');
            var li = document.createElement("li");
            button.innerHTML = "test";
            var name = item["name"];
            button.innerHTML = name;
            button.classList.add("dropdown-item")
            button.onclick = function () {
                var subcorpQueryBox = document.getElementById("supcorptextbox")
                subcorpQueryBox.innerHTML = item["query"].replaceAll("%27", "\"").replaceAll("%20", " ").replaceAll("%2E", ".").replaceAll("%5F", "_");
                updateSubcorpDropdown(item["name"]);
                submitKeyword("keyword")
            }
            localStorage.setItem(item["name"], item["query"]);
            li.appendChild(button);
            dropdownUL.appendChild(li);
            updateSubcorpDropdown(name.replaceAll("MODNLP_", ""));
        });

        submitKeyword("keyword");
        corpusStatsModel();
    };

    input.click();
}
function corpChanged() {
    let corp = document.getElementById("corpusSelect").value;
    fetchSubcorpusAttributesd(corp)
    var el = document.getElementById("corpusSelect");
    var text = el.options[el.selectedIndex].innerHTML;
    document.getElementById("corpLabel").innerHTML = text;
    headersfetched = false;
    corpusStatsModel()
    console.log("corpus changed");
    submitKeyword("keyword")

    //    clear named subcorpus dropdown
    //    rebuild if relevant else none
}

function dropdownclick(logic, classstr) {
    let dropper = document.getElementById(classstr);
    dropper.innerText = logic;
    updateTextBox();
}

function updateTextBox() {
    let tb = document.getElementById("supcorptextbox")
    tb.value = ""
    let first = true;
    for (const attElement of subcorpatts) {
        let selbox = document.getElementById(attElement + "Select")
        let cbox = document.getElementById(attElement + "Checked")
        let dropper = document.getElementById(attElement + "dropper")
        varselecteditems = $(selbox).val();
        var txtstring = "";
        if (varselecteditems.length > 0 & !first) {
            txtstring += dropper.innerText.toString().toLowerCase().trim() + " ";
        }
        for (const selitm of varselecteditems) {
            if (txtstring === "" || txtstring === "and " || txtstring === "or ") {
                if (cbox.checked) {
                    txtstring += "(not ($s/" + attElement + "=%27" + selitm.trim().replaceAll(" ", "%20").replaceAll(".", "%2E").replaceAll("_", "%5F") + "%27";
                } else {
                    txtstring += "($s/" + attElement + "=%27" + selitm.trim().replaceAll(" ", "%20").replaceAll(".", "%2E").replaceAll("_", "%5F") + "%27";
                }
            } else {
                txtstring += " or $s/" + attElement + "=%27" + selitm.trim().replaceAll(" ", "%20").replaceAll(".", "%2E").replaceAll("_", "%5F") + "%27";
            }
        }
        if (varselecteditems.length > 0) {
            if (cbox.checked) {
                tb.value += txtstring + ")) ";
                first = false;
            } else {
                tb.value += txtstring + ") ";
                first = false;
            }
        }
    }
}


function dlConcordance() {
    var element = document.createElement('a');
    var filename = "concordance.txt";
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(keyword.value + "\n" + currentData));
    element.setAttribute('download', filename);

    element.style.display = 'none';
    document.body.appendChild(element);

    element.click();

    document.body.removeChild(element);
}


function loadConcordance() {
    var input = document.createElement('input');
    input.type = 'file';
    input.onchange = e => {

        // getting a hold of the file reference
        var file = e.target.files[0];

        // setting up the reader
        var reader = new FileReader();
        reader.readAsText(file, 'UTF-8');

        reader.onload = readerEvent => {
            var content = readerEvent.target.result;

            var lines = content.split('\n');
            var kword = lines[0]
            currentKeyword = kword
            // remove one line, starting at the first position
            lines.splice(0, 1);
            // join the array back into a single string
            content = lines.join('\n');
            currentData = content
            dataProcess(content, kword)
            dataProcessMosaic(content, kword)
            buildConcMetadata();
            dataProcessMetafacet("Format")
        }
    }
    input.click();
}


function redrawMosaic() {
    dataProcessMosaic(currentData, currentKeyword);
}

function sort(pos) {
    sortClick = true;
    sortpos = pos;
    sort1pos = pos
    document.getElementById("dropdownMenu2").innerHTML = pos;
    dataProcess(currentData, currentKeyword);
    sortClick = false;
}
function sort1(pos) {
    sortClick = true;
    sort2pos = pos
    document.getElementById("dropdownMenu3").innerHTML = pos;
    dataProcess(currentData, currentKeyword)
    sortClick = false;
    return true;
}
function sort2(pos) {
    sortClick = true;
    sort3pos = pos
    document.getElementById("dropdownMenu4").innerHTML = pos;
    dataProcess(currentData, currentKeyword)
    sortClick = false;
}


function highlightWord(pos, selectedWord) {
    Mosaicword = selectedWord;
    // const collection = Array.from(document.getElementsByClassName(selectedWord));
    // collection.forEach(element => {
    //   element.style.color = "purple";
    //   element.classList.add("concHighlight");
    //   element.parentElement.classList.add("concHighlight")
    //     //Disabled highlight of full line as nested selections are killing performance
    //   // const collection2 = Array.from(document.getElementsByClassName(element.parentElement.classList[2]));
    //   // collection2.forEach(element2 => {
    //   //   element2.classList.add("concHighlight");
    //   // });
    // });
    // setTimeout(function (d) {
    //     w2ui.grid.scrollIntoView(parseInt(collection[0].parentElement.classList[2]));
    // },200)
}

let data = ""
var requestOptions = {
    method: 'GET',
};

async function fetchSubcorpusAttributesd(corpus) {
    let text0 = window.API_BASE_URL || 'https://genealogies.mvm.ed.ac.uk'
    let text1 = text0.concat(corpus).concat('/attchooser?')
    let text3 = 'request=attchooserspecs'
    let text4 = text1.concat(text3)
    let attributes = "";
    let form = document.getElementById("subcorpusForm")
    form.innerHTML = "";
    try {
        let response = await fetch(text4, requestOptions)
        attributes = await response.text();
    } catch (e) {
        return e.message;
    }
    attributes = attributes.trim().split(";")

    let selectors = attributes.filter((element, index) => {
        return index % 2 === 1;
    })
    let selectorLabels = attributes.filter((element, index) => {
        return index % 2 === 0;
    })
    subcorpatts = selectors;
    subcorpattsLabels = selectorLabels;
    for (const selectorsKey in selectors) {
        fetchSubcorpusAttribute(corpus, selectors[selectorsKey], selectorLabels[selectorsKey])
    }
    form.insertAdjacentHTML('beforeend', subTextHtml);
}

// http://genealogies.mvm.ed.ac.uk:1245/attoptions?request=attoptions&xqueryattribs=
async function fetchSubcorpusAttribute(corpus, selector, title) {
    let text0 = window.API_BASE_URL || 'https://genealogies.mvm.ed.ac.uk'
    let text1 = text0.concat(corpus).concat('/attoptions?')
    let text3 = 'request=attoptions&xqueryattribs='
    let text4 = text1.concat(text3).concat(selector)
    let attoption = "";
    let form = document.getElementById("subcorpusForm")
    title = title.split("/");
    title = title[title.length - 1]
    form.insertAdjacentHTML('beforeend', selectHtml.replaceAll("theclass", selector).replaceAll("titleText", title))
    try {
        let response = await fetch(text4, requestOptions)
        attoption = (await response.text());
        attoption = attoption.split('_,_');
        for (let i = 0; i < attoption.length; i++) {
            let att = attoption[i];
            if (att.charAt(0) === "_") {
                att = att.replace("_", "");
            }
            if (att.charAt(att.length - 1) === "_") {
                att = att.substring(0, att.length - 1);
            }
            attoption[i] = att;
        }
    } catch (e) {
        return e.message;
    }
    let thisBox = document.getElementById(selector + "Select")
    for (let attoptionElement of attoption) {
        thisBox.insertAdjacentHTML('beforeend', optionHtml.replaceAll("opVal", attoptionElement));
    }
}

// http://genealogies.mvm.ed.ac.uk:1245/attoptions?request=attoptions&xqueryattribs=
async function fetchNumTokensOfTypeInCorpus(corpus, word) {
    let contextWidth = document.getElementById("ContextSize").value;
    let text0 = window.API_BASE_URL || 'https://genealogies.mvm.ed.ac.uk'
    let text1 = text0.concat(corpus).concat('/freqword?').concat('&keyword=').concat(word)


    let text2 = "&case=insensitive&context=" + contextWidth + "&request=freqwords";
    if (checkbox.checked != false) {
        text2 = "&case=sensitive&context=" + contextWidth + "&request=freqwords"
    }
    let text3 = text1.concat(text2)
    let text4 = text3 //.concat(document.getElementById("supcorptextbox").value)

    try {
        let response = await fetch(text4, requestOptions)
        return response.text();
    } catch (e) {
        return e.message;
    }
}


async function fetchConcordance(keyword, corpus, markdowSelect) {
    removedViaMetafacet = new Set();
    toberemovedViaMetafacet = new Set();
    removedViaDelete = new Set();
    removedViaMosaic = new Set();
    indextoremove = [];
    sentencemap = {};
    sortpos = "filename";
    let contextWidth = document.getElementById("ContextSize").value;
    let text0 = window.API_BASE_URL || 'https://genealogies.mvm.ed.ac.uk'
    let text1 = text0.concat(corpus).concat('/concordancer?sgml=').concat("no").concat('&keyword=')
    let text2 = text1.concat(keyword.replaceAll("+", "%2b"))
    var checkbox = document.getElementById('checkCase');
    let text3 = "&case=insensitive&context=" + contextWidth + "&request=concord";
    if (checkbox.checked != false) {
        text3 = "&case=sensitive&context=" + contextWidth + "&request=concord"
    }
    let text4 = text2.concat(text3)

    if (subcorpenabled && document.getElementById("supcorptextbox").value != "") {
        text4 = text4.concat("&xquerywhere=" + document.getElementById("supcorptextbox").value)
    }
    try {
        let concordancebox = document.getElementById("concbox")
        concordancebox.innerHTML = "<div class=\"spinner-border text-success d-flex align-items-center justify-content-center\" role=\"status\">" +
                "  <span class=\"visually-hidden\">Loading...</span>" +
                "</div>";
        // let fnfn = document.getElementById("filename")
        // fnfn.innerHTML = "<br><br><h2>Loading Concordance          </h2>";
        // let lctx = document.getElementById("leftconc")
        // lctx.innerHTML = "";
        // let rttx = document.getElementById("rightconc")
        // rttx.innerHTML = "";
        let chartBox = document.getElementById("chart")
        chartBox.innerHTML = "<br><br><h2>Loading Concordance          </h2><div class=\"spinner-border text-success d-flex align-items-center justify-content-center\" role=\"status\">" +
                "  <span class=\"visually-hidden\">Loading...</span>" +
                "</div>";
        let chartBox2 = document.getElementById("metachart")
        chartBox2.innerHTML = "<div class=\"spinner-border text-success d-flex align-items-center justify-content-center\" role=\"status\">" +
                "  <span class=\"visually-hidden\">Loading...</span>" +
                "</div>";

        let response = await fetch(text4, requestOptions)
        data = await response.text();
    } catch (e) {
        console.log(e.message)
        return e.message;
    }
    currentData = data;
    currentKeyword = keyword;
    dataProcess(data, keyword);
    dataProcessMosaic(data, keyword);
    // localStorage.clear()
    //document.getElementById("corpusSelect").value+"_headers

    if (!(localStorage.getItem(document.getElementById("corpusSelect").value + "_headers") === null)) {
        headermap = JSON.parse(localStorage.getItem(document.getElementById("corpusSelect").value + "_headers"));
        isSectionedHeader = false;
        buildConcMetadata();
        fetchheader(corpus);
    } else {
        if (!headersfetched) {
            console.log("getting headers " + corpus);
            await fetchheader(corpus);
        } else {
            buildConcMetadata();
        }
    }
}

async function fetchheader(corpus) {
    let text0 = window.API_BASE_URL || 'https://genealogies.mvm.ed.ac.uk'
    let text1 = text0.concat(corpus).concat('/allheaders?request=dldHeaders')
    let headers = "";
    try {
        document.getElementById("corpusStatsbtn").classList.add("disabled")
        let response = await fetch(text1, requestOptions)
        headers = await response.text();
    } catch (e) {
        return e.message;
    }
    headersfetched = true;
    processHeaders(headers)
    if (corpus === "/omc-server") {
        await processImageMetadata(headers, corpus)
    }
    document.getElementById("corpusStatsbtn").classList.remove("disabled")
    console.log("images processed")
}


async function processImageMetadata(headers, corpus) {
    var hdrList = headers.split("\n")
    for (let i = 1; i < hdrList.length; i++) {
        let fn = hdrList[i].split("<sep/>")[0];
        if (fn == "")
            continue;
        let text0 = window.API_BASE_URL || "https://genealogies.mvm.ed.ac.uk";
        let text1 = text0.concat(corpus.split("-")[0]).concat("/headers//");
        let text2 = text1.concat(fn.split(".")[0]);
        let text3 = text2.concat(".hed");
        let text4 = text3;
        try {
            let response = await fetch(text4, requestOptions)
            data = await response.text();
            var parser = new DOMParser();
            var xmlDoc = parser.parseFromString(data, "text/xml");
            visuals = xmlDoc.getElementsByTagName('visual')
            let outLs = []
            for (let i = 0; i < visuals.length; i++) {
                outLs.push([visuals[i].getElementsByTagName('img')[0].getAttribute("src"), visuals[i].getAttribute("pos")])
            }
            fn2imageMap.set(fn.split(".")[0], outLs);
        } catch (e) {
            return e.message;
        }
    }
}


function submitKeyword(id) {
    Mosaicword = "";
    var value = document.getElementById(id).value
    var selectvalue = document.getElementById("corpusSelect").value
    markdowSelect = document.getElementById("markdownSelect").value
    sort1pos = "filename";
    sort2pos = "filename";
    sort3pos = "filename";
    document.getElementById("dropdownMenu2").innerText = "Sort position 1";
    document.getElementById("dropdownMenu3").innerText = "Sort position 2";
    document.getElementById("dropdownMenu4").innerText = "Sort position 3";
    document.getElementById("metatextbox1").innerHTML = "";

    fetchConcordance(value, selectvalue, markdowSelect)
}

function clickExtract() {

    fetchextract(document.getElementById("corpusSelect").value, filepath, extractpos)
    var myModal1 = new bootstrap.Modal(document.getElementById("exampleModal1"), {});
    myModal1.show();
}

function clickMetadata() {
    let metafile = grid.get(grid.getSelection())[0].filename
    fetchSingleMetadata(document.getElementById("corpusSelect").value, metafile.trim())
    var myModal1 = new bootstrap.Modal(document.getElementById("exampleModal3"), {});
    myModal1.show();
}

function deleteLine() {
    grid.getSelection().forEach(element1 => {
        removedViaDelete.add(grid.get(element1)["tablefname"].split("class=\"")[1].split(" ")[2]);
    });
    w2ui.grid.delete(true);

    dataProcess(currentData, currentKeyword)
    dataProcessMosaic(currentData, currentKeyword)
    buildConcMetadata()
    document.getElementById("linesreturned").innerHTML = "Lines returned : " + grid.records.length;

}

function clickConc(file, filePos, section, line) {
    extractpos = filePos;
    filepath = file;
    cline = line;
    extractsection = section;

    const collection0 = Array.from(document.getElementsByClassName("concord"));
    collection0.forEach(element => {
        element.classList.remove("concselected");
    });

    const collection = Array.from(document.getElementsByClassName(line));
    collection.forEach(element1 => {
        element1.classList.add("concselected");
    });
}

function escapeUnicode(str) {
    return str.replace(/[^\0-~]/g, function (ch) {
        return "\\u" + ("0000" + ch.charCodeAt().toString(16)).slice(-4);
    });
}

async function getCorpusDesc() {
    //spinMeta.classList.remove("d-none");

    let theDiv = document.getElementById('corpusDescContent');
    theDiv.innerHTML = "<div class=\"spinner-border text-success d-flex align-items-center justify-content-center\" role=\"status\">" +
            "  <span class=\"visually-hidden\">Loading...</span>" +
            "</div>";
    let tokenFileSwitch = document.getElementById('switchType');
    let output = "";
    let text0 = window.API_BASE_URL || "https://genealogies.mvm.ed.ac.uk";
    let text1 = text0.concat(document.getElementById("corpusSelect").value).
            concat("/corpusdesc//");
    let text2 = text1.concat("?casesensitive=FALSE&request=corpusdesc");
    let text4 = text2;
    if (subcorpenabled && document.getElementById("supcorptextbox").value != "") {
        text4 = text4.concat("&xquerywhere=" + document.getElementById("supcorptextbox").value)
    }
    try {
        if (!sessionStorage.getItem(document.getElementById("corpusSelect").value + "_map") === null) { //!sessionStorage.getItem(document.getElementById("corpusSelect").value+"_map") === null
            let hm2 = sessionStorage.getItem(document.getElementById("corpusSelect").value + "_map");
            headermap2 = new Map(JSON.parse(hm2));
        } else {
            headermap2 = new Map();
            let response = await fetch(text4, requestOptions)
            fdata = await response.text();

            fdata = fdata.replaceAll("<html>", "").replaceAll(",", "");
            fdata = fdata.split("\n");
        }
    } catch (e) {
        return e.message;
    } finally {
        for (let i = 0; i < fdata.length - 1; i++) {
            let splitfdata = fdata[i].split("<sep/>")
            if (splitfdata.length > 3) {
                if (splitfdata !== undefined) {
                    if (splitfdata.length > 4) {
                        const object1 = headermap[splitfdata[1] + "s1"]
                        var badJSON = object1.toString();
                        var attributes = ""
                        try {
                            var objCorrected = badJSON.replace(/(['"])?([a-zA-Z0-9_]+)(['"])?:([^\/])/g, '"$2":$4');
                            attributes = JSON.parse(objCorrected)
                        } catch (e) {
                            //console.log(objCorrected)
                            console.log(e)
                        }
                        var keys = Object.keys(attributes)
                        let tempMap = new Map()
                        for (let j = 0; j < keys.length; j++) {
                            if (!["Filename", "ID", "Title"].includes(keys[j])) {
                                tempMap = headermap2.get(keys[j])
                                thisAtt = attributes[keys[j]]
                                if (thisAtt === "") {
                                    thisAtt = "N/A"
                                }
                                if (tempMap !== undefined) {
                                    let numToAdd = parseInt(splitfdata[4]);
                                    if (tokenFileSwitch.checked)
                                        numToAdd = 1;
                                    if (tempMap.has(attributes[keys[j]])) {
                                        let facet = tempMap.get(attributes[keys[j]])
                                        tempMap.set(thisAtt, parseInt(facet) + numToAdd)
                                    } else {
                                        tempMap.set(thisAtt, numToAdd)
                                    }
                                } else {
                                    let numToAdd = parseInt(splitfdata[4]);
                                    if (tokenFileSwitch.checked)
                                        numToAdd = 1;
                                    tempMap = new Map();
                                    tempMap.set(thisAtt, numToAdd)
                                }
                                headermap2.set(keys[j], tempMap)
                            }

                        }
                    } else {
                        output += i + splitfdata[1] + " = " + splitfdata[2] + "\n"
                        output += i + splitfdata[1] + " = " + splitfdata[3] + "\n"
                        output += i + splitfdata[1] + " = " + splitfdata[4] + "\n"
                        output += i + splitfdata[1] + " = " + splitfdata[5] + "\n"
                        console.log("skipped")
                    }
                }
            } else {
                if (splitfdata[1] == "No. of tokens") {
                    //console.log(splitfdata)
                    totalNumTokens = parseInt(splitfdata[2])
                }
            }
        }
        sessionStorage.setItem(document.getElementById("corpusSelect").value + "_map", JSON.stringify(Array.from(headermap2.entries())));
    }

    theDiv.innerHTML = "";
    let tooltip1 = document.createElement("div")
    tooltip1.className = "toolTip";
    tooltip1 = theDiv.appendChild(tooltip1);
    let fileOrTokenStr = " Tokens";
    if (tokenFileSwitch.checked) {
        fileOrTokenStr = " Files"
    }
    // This should be from properties file
    var topkeys = []; // ["Format","Organisation","Publication_Date","Journal","Online_magazine","Blog","Region"];
    topkeys = Array.from(headermap2.keys())
    var row = document.createElement("div");
    var box = document.getElementById("corpusDescContent");
    box.append(row)
    var arr = ['Filename', "ID", "Source_Filename", "Outlet", "Collection_Title", "Original_Title"]
    if (document.getElementById("corpLabel").innerHTML === "SHE Corpus") {
        arr = ["Author", 'Filename', "ID", "Source_Filename", "Outlet", "Collection_Title", "Original_Title"]
    }
    for (let i = 0; i < arr.length; i++) {
        if (topkeys.includes(arr[i])) {          //checking weather array contain the id
            topkeys.splice(topkeys.indexOf(arr[i]), 1);               //adding to array because value doesnt exists
        }
    }
    tooltip1 = theDiv.appendChild(tooltip1);
    for (let k = 0; k < topkeys.length; k++) {
        let gridcol = document.createElement("div")
        gridcol.className = "col";
        gridcol.id = "corpusDescContent" + k
        gridcol.style.justifyContent = "center";
        if (k % 2 == 0) {
            row = document.createElement("div");
            row.className = "row";
            box.append(row)
        }
        row.append(gridcol)
        var sorted = new Map([...headermap2.get(topkeys[k]).entries()].sort((a, b) => parseInt(b[1]) - parseInt(a[1])));

        var letters = Array.from(sorted.keys())
        var numbers = Array.from(sorted.values())

        // if(topkeys[k] === "Organisation"){
        //     console.log(letters)
        //     console.log(numbers)
        // }
        const height = 13 * numbers.length
        // const height = 800;
        const width = 420;
        const barWidth = height / numbers.length
        const margin = {left: 2, top: 15, right: 2, bottom: 10}
        const getRatio = side => (margin[side] / width) * 100 + '%'
        const marginRatio = {
            left: getRatio('left'),
            top: getRatio('top'),
            right: getRatio('right'),
            bottom: getRatio('bottom')
        }

        let content = document.createTextNode(topkeys[k] + ": Number of" + fileOrTokenStr);
        var span = document.createElement('span');
        span.style.justifyContent = "center";
        span.style.fontSize = "24px";
        span.style.fontWeight = "bold";
        span.appendChild(content);
        gridcol.appendChild(span);

        const svg = d3
                .select('#corpusDescContent' + k)
                .append('svg')
                .style(
                        'padding',
                        marginRatio.top +
                        ' ' +
                        marginRatio.right +
                        ' ' +
                        marginRatio.bottom +
                        ' ' +
                        marginRatio.left +
                        ' '
                        )
                .attr('preserveAspectRatio', 'xMinYMin meet')
                .attr(
                        'viewBox',
                        '0 0 ' +
                        (width + margin.left + margin.right) +
                        ' ' +
                        (height + margin.top + margin.bottom)
                        )


        const x = d3.scale
                .ordinal()
                .domain(letters)
                .rangeRoundBands([0, height], .4, .1)


        const xAxis = d3.svg
                .axis()
                .scale(x)
                .orient('bottom')
        let ticksn = 5;

        let y = ""
        let format = d3.format("s");
        var yAxis;
        if ($('#switchLog').is(':checked')) {
            y = d3.scale.log()
                    .domain([1, d3.max(numbers)])
                    .range([0, width - 160 - margin.right]);
            ticksn = 1;

            yAxis = d3.svg
                    .axis()
                    .scale(y)
                    .orient('bottom').tickFormat(function (d) {
                if (Math.log10(d) % 1 === 0)
                    return format(d);
            });
        } else {
            y = d3.scale.linear()
                    .domain([0, d3.max(numbers)])//1e-6
                    .range([0, width - 160 - margin.right]);
            format = d3.format("s");
            ticksn = 8;

            yAxis = d3.svg
                    .axis()
                    .scale(y)
                    .orient('bottom').ticks(ticksn).tickFormat(format);
        }

        //                         let zoom = d3.behavior.zoom()
        //                             .y(y)
        //                             .scaleExtent([1, 20])
        //                             .on('zoom', zoomed);
        //
        //                         svg.call(zoom);
        //
        //                         function zoomed() {
        //                           svg.call(yAxis);
        // }

        const bar = svg
                .selectAll('g')
                .data(numbers)
                .enter()
                .append('g')

        // const colorScale = d3.scale.category20();
        const colorScale = d3.scale.category10();
        colorScale.domain(letters);

        // svg.append('g')
        //      .attr('class', 'x axis')
        //      .call(xAxis);
        bar
                .append('rect')
                .attr('class', 'line')
                .attr('width', d => y(d))
                .attr('height', 1)
                .attr('y', function (d, i) {
                    return x(letters[i]) + 6
                })
                .attr('x', 0)
                .attr("fill", function (d) {
                    return "black";
                })
                .attr('transform', 'translate(6,0)')


        bar.append('circle')
                .attr("cx", function (d) {
                    return y(d)
                })
                .attr("cy", function (d, i) {
                    return x(letters[i]) + 6
                })
                .attr("r", "3")
                .style("fill", function (d, i) {
                    return colorScale(i);
                })
                .attr("label", function (d, i) {
                    return  letters[i];
                })
                .attr("stroke", "black")
                .attr('transform', 'translate(6,0)')
                .on("mousemove", function (d, i) {
                    tooltip1.style.left = d3.event.pageX + 10 + "px";
                    tooltip1.style.top = d3.event.pageY + 10 + "px";
                    tooltip1.style.display = "inline-block";
                    tooltip1.style.position = "fixed";
                    tooltip1.style.overflow = "hidden";
                    tooltip1.innerHTML = this.getAttribute("label").replaceAll("_", " ") + " : " + d.toLocaleString() + " " + fileOrTokenStr;
                })
                .on("mouseout", function (d) {
                    tooltip1.style.display = "none";
                })

        bar.append("text")
                .attr("y", function (d, i) {
                    return  x(letters[i]) + 3 + 6;
                })
                .attr("text-anchor", "start")
                .attr("x", d => y(d) + 6)
                .attr("label", function (d, i) {
                    return  letters[i];
                })
                .attr('transform', 'translate(6,0)')
                .on("mousemove", function (d, i) {
                    tooltip1.style.left = d3.event.pageX + 10 + "px";
                    tooltip1.style.top = d3.event.pageY + 10 + "px";
                    tooltip1.style.display = "inline-block";
                    tooltip1.style.position = "fixed";
                    tooltip1.style.overflow = "hidden";
                    tooltip1.innerHTML = this.getAttribute("label").replaceAll("_", " ") + " : " + d.toLocaleString() + " " + fileOrTokenStr;

                })
                .on("mouseout", function (d) {
                    tooltip1.style.display = "none";
                })
                .style("font-size", "11px")
                .attr("font-weight", 450)
                .text(function (d, i) {
                    let words = letters[i].split("_");
                    if (letters[i].length < 45) {
                        return letters[i].split("_").join(" ")
                    }
                    if (letters[i].split("_").length > 2) {
                        if (words[0].length + words[1].length + words[2].length < 40) {
                            out = words[0] + " " + words[1] + " " + words[2]
                            if (out.length < letters[i].length) {
                                return out + "..."
                            } else {
                                return out
                            }
                        } else {
                            if (words[0].length + words[1].length < 40) {
                                out = words[0] + " " + words[1]
                                if (out.length < letters[i].length) {
                                    return out + "..."
                                } else {
                                    return out
                                }
                            } else {
                                if (letters[i].split)
                                    out = words[0]
                                if (out.length < letters[i].length) {
                                    return out + "..."
                                } else {
                                    return out
                                }
                            }
                        }
                    } else {
                        if (letters[i].split("_").length > 1) {
                            out = words[0] + " " + words[1]
                            if (out.length < letters[i].length) {
                                return out + "..."
                            } else {
                                return out
                            }

                        } else {
                            out = words[0]
                            if (out.length < letters[i].length) {
                                return out + "..."
                            } else {
                                return out
                            }
                        }
                    }
                });



        //+" : " + d + fileOrTokenStr;


        // bar.append("text")
        //       .attr("y", function(d) { return  x(letters[numbers.indexOf(d)]); })
        //       .attr("text-anchor", "start")
        //       .style("font-size", "11px")
        //         .attr("font-weight", 350)
        //       .text(function(d) { return letters[numbers.indexOf(d)] +" : " + d + fileOrTokenStr; })
        svg.append('rect')
                .attr('class', 'line')
                .attr('width', width - 160)
                .attr('height', 1)
                .attr('y', 0)
                .attr('x', 0)
                .attr("fill", function (d) {
                    return "grey";
                })
                .attr('transform', 'translate(6,' + (height - margin.bottom + 15) + ')')

        svg.append('g')
                .attr('class', 'y axis')
                .style("font-size", "11px")
                .attr('transform', 'translate(6,' + (height - margin.bottom + 15) + ')')
                .call(yAxis);
    }
    if (document.getElementById("subcorporaDropdown").innerHTML === "Select a subcorpus" || document.getElementById("subcorporaDropdown").innerHTML === "None") {
        document.getElementById("corpOverview").innerHTML = "Corpus Overview :" + document.getElementById("corpLabel").innerHTML
    } else {
        document.getElementById("corpOverview").innerHTML = "Corpus Overview :" + document.getElementById("subcorporaDropdown").innerHTML
    }
}
function corpusStatsModel() {
    // window.open("http://localhost:63342/webcli/index.html?_ijt=17rmr781637bavurav3ht6vnf6&_ij_reload=RELOAD_ON_SAVE" + '#corpusStatsModel', '');
    console.log("Stats requested")
      getCorpusDesc();

}

        
//https://genealogies.mvm.ed.ac.uk/freqlist//?casesensitive=FALSE&maxlistsize=0&request=freqlist&skipfirst=0
async function getFreqkList() {
    let text0 = window.API_BASE_URL || 'https://genealogies.mvm.ed.ac.uk'
    let text1 = text0.concat(document.getElementById("corpusSelect").value).concat('/freqlist//')
    let text2 = text1.concat("?casesensitive=FALSE&maxlistsize=0&request=freqlist")
    let text4 = text2;
    if (subcorpenabled && document.getElementById("supcorptextbox").value != "") {
        xquery = document.getElementById("supcorptextbox").value.replaceAll("%27", "'");
        xquery = escape(xquery.trim()).replaceAll("/", "%2F").replaceAll("@","%40");               
        text4 = text4.concat("&xquerywhere=" + xquery);
    }
    try {
        grid1.clear()
        let response = await fetch(text4.concat("&skipfirst=0"), requestOptions);
        fdata = await response.text();


        // var output = document.getElementById('flistdiv');

        var lines = fdata.replaceAll(".", '').replaceAll(",", '').replaceAll("%", '').split("\n");
        htmlstr = "<h3> Number of Tokens: "
        htmlstr += lines[0].split("<sep/>")[2] + "</h3>>"
        let rid = 0
        for (let i = 2; i < lines.length; i++) {
            line = lines[i].toString();
            linesplit = line.split("<sep/>")
            isnum = /^\d+$/.test(linesplit[1])
            if (!isnum) {
                grid1.records.push({
                    recid: rid,
                    rank: Number(linesplit[0]),
                    type: linesplit[1],
                    count: Number(linesplit[2])

                });
                rid += 1;
            }
        }
        //htmlstr += "</tbody></table>"
        // output.innerHTML = htmlstr;
        grid1.render('#flistdiv');
        document.getElementById("FLNUM").innerHTML = htmlstr
    } catch (e) {
        return e.message;
    }

}

function closeflist() {
    var output = document.getElementById('flistdiv');
    output.innerHTML = "<div class=\"spinner-border text-primary\" role=\"status\">\n" +
            "  <span class=\"visually-hidden\">Loading...</span>\n" +
            "</div>"

}


//need to parse correctly
async function fetchSingleMetadata(corpus, file) {

    let text0 = window.API_BASE_URL || 'https://genealogies.mvm.ed.ac.uk'
    let text1 = text0.concat(corpus.split("-")[0]).concat('/headers//')
    let text2 = text1.concat(file.split("/").pop().split(".")[0])
    let text3 = text2.concat(".hed")

    let text4 = text3

    try {
        let response = await fetch(text4, requestOptions)
        data = await response.text();
        var output = document.getElementById('metadatadiv');
        data = data.replaceAll("src=\"", "src=\"" + (window.API_BASE_URL || "https://genealogies.mvm.ed.ac.uk") + "/omc/headers/")
        data = data.replaceAll("<document", "<b>Document:</b>")
        data = data.replaceAll("filename=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Filename:</b> ")
        data = data.replaceAll("publication_date=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Publication Date:</b> ")
        data = data.replaceAll("capture_date=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Capture Date:</b> ")
        data = data.replaceAll("format=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Format:</b> ")
        data = data.replaceAll("article_type=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Article Type:</b> ")
        data = data.replaceAll("journal=", "<br>&nbsp;&nbsp;&nbsp;&nbsp;<b>Journal=</b> ")
        data = data.replaceAll("<title>", "<br><b>Title:</b> ")
        data = data.replaceAll("<author>", " <br>&nbsp;&nbsp;&nbsp;&nbsp;<b>Author:</b> ")
        data = data.replaceAll("</author>", "")
        data = data.replaceAll("<organisation", "<br><b>Organisation:</b> ")
        data = data.replaceAll("name=", "")
        data = data.replaceAll("<copyright", "<br><b>Copyright: </b>")
        data = data.replaceAll("<visual_copyright", "<br><b>Visual Copyright: </b>")
        data = data.replaceAll(" status=", "<br>&nbsp;&nbsp;&nbsp;&nbsp;<b>Status:</b> ")
        data = data.replaceAll("<holder>", "<br>&nbsp;&nbsp;&nbsp;&nbsp;<b>Holder:</b> ")
        data = data.replaceAll("<comment>", "<br>")
        data = data.replaceAll("<comments>", "<br>&nbsp;&nbsp;&nbsp;&nbsp;<b>Comments:</b> ")
        data = data.replaceAll("<DOI>", "<br><b>doi:</b> ")
        data = data.replaceAll("<section", "<br><br><b>Section:</b> ")
        data = data.replaceAll(" id=", "<br>&nbsp;&nbsp;&nbsp;&nbsp; id: ")
        data = data.replaceAll("<visual>", "<br><b>Visual:</b> ")
        data = data.replaceAll("</visual>", "")
        data = data.replaceAll("<caption>", "<br>&nbsp;&nbsp;&nbsp;&nbsp;<b>Caption:</b> ")
        data = data.replaceAll("<taxon", "<br>&nbsp;&nbsp;&nbsp;&nbsp;<b>Taxon:</b> ")
        data = data.replaceAll("class=", "<br>&nbsp;&nbsp;&nbsp;&nbsp;Class: ")
        data = data.replaceAll("order=", "<br>&nbsp;&nbsp;&nbsp;&nbsp;Order: ")
        data = data.replaceAll("family=", "<br>&nbsp;&nbsp;&nbsp;&nbsp;Family: ")
        data = data.replaceAll("qualifier=", "<br>&nbsp;&nbsp;&nbsp;&nbsp;Qualifier: ")
        //gok Collection_title:
        data = data.replaceAll("<collection_title>", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Collection Title: </b> ")
        data = data.replaceAll("</collection_title>", "")
        data = data.replaceAll("subcorpusid=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Subcorpus id: </b> ")
        data = data.replaceAll(" language=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Language: </b> ")
        data = data.replaceAll(" authorship_date=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Authorship Date: </b> ")
        data = data.replaceAll(" publication_date=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Publication Date: </b> ")
        data = data.replaceAll(" outlet=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Outlet: </b> ")
        data = data.replaceAll("internet_outlet=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Internet Outlet: </b> ")


        data = data.replaceAll("<summary>", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Summary:</b> ")
        data = data.replaceAll("</summary>", "")
        data = data.replaceAll("<translation", "<br><b>Translation:</b> ")
        data = data.replaceAll("</translation>", "")
        data = data.replaceAll("<translator", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Translator:</b> ")
        data = data.replaceAll("</translator>", "")
        data = data.replaceAll("<source", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Source:</b> ")
        data = data.replaceAll(" date=", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Date: </b> ")
        data = data.replaceAll("<original_title>", "<br><b>&nbsp;&nbsp;&nbsp;Original Title: </b> ")
        data = data.replaceAll("<terms>", "<br><b>&nbsp;&nbsp;&nbsp;&nbsp;Terms: </b> ")
        data = data.replaceAll("</terms>", "")
        data = data.replaceAll("</source>", "")

        //data = data.replaceAll("src=","<br>src: ")
        data = data.replaceAll("\">", "\"")
        // data = data.replaceAll("\'>","\'")
        data = data.replaceAll(" />", "")
        data = data.replaceAll("\'/>", "'")
        data = data.replaceAll(" >", "")
        data = data.replaceAll("/>", "")

        let sect = grid.get(grid.getSelection())[0].section
        extractsection = sect;
        if (extractsection != "na") {
            data = data.replaceAll(extractsection, "<b><mark>" + extractsection + "</mark></b> ")
        } else {
            data = data.replaceAll("s1", "<b><mark>" + "s1" + "</mark></b> ")
        }

        output.innerHTML = data;
    } catch (e) {
        return e.message;
    }
}

async function fetchextract(corpus, file, filePos) {
    let text0 = window.API_BASE_URL || 'https://genealogies.mvm.ed.ac.uk'

    let text1 = text0.concat(corpus).concat('/extractor?sgml=').concat(document.getElementById("markdownSelect").value).concat('&keyword=')
    let text2 = text1.concat(currentKeyword.trim())
    let text3 = '&context=' + (document.getElementById("extractnumber").value / 2) + '&request=extract&filename='.concat(grid.get(grid.getSelection())[0].filename).concat('&position=').concat(grid.get(grid.getSelection())[0].posInFile)
    let text4 = text2.concat(text3)

    try {
        let response = await fetch(text4, requestOptions)
        data = await response.text();
        var output = document.getElementById('extractDiv');
        output.innerHTML = data;
    } catch (e) {
        return e.message;
    }
}

async function updateExtract() {
    let text0 = window.API_BASE_URL || 'https://genealogies.mvm.ed.ac.uk'
    let text1 = text0.concat(document.getElementById("corpusSelect").value).concat('/extractor?sgml=').concat(document.getElementById("markdownSelect").value).concat('&keyword=')
    let text2 = text1.concat(currentKeyword.trim())
    let text3 = '&context=' + (document.getElementById("extractnumber").value / 2) + '&request=extract&filename='.concat(filepath.trim()).concat('&position=').concat(extractpos)
    let text4 = text2.concat(text3)
    try {
        let response = await fetch(text4, requestOptions)
        data = await response.text();

        var output = document.getElementById('extractDiv');
        output.innerHTML = data;
    } catch (e) {
        return e.message;
    }
}

function processHeaders(hdrs) {
    var hdrList = hdrs.split("\n")
    var hdrProps = hdrList[0].split("<section/>");
    var fileAttrNames = hdrProps[0].split("<sep/>");
    if (fileAttrNames[fileAttrNames.length - 1].trim() === "") {
        fileAttrNames.pop()
    }
    var fileAttributes;
    if (hdrProps.length > 1)
        sectionAttrNames = hdrProps[1].split("<sep/>");
    for (let i = 1; i < hdrList.length; i++) {
        sections = hdrList[i].split("<section/>");
        for (let j = 0; j < sections.length; j++) {
            var jsonString = "{";
            var section = sections[j];
            if (j == 0) {
                fileAttributes = section.split("<sep/>");
                if (fileAttributes[fileAttributes.length - 1].trim() === "") {
                    fileAttributes.pop()
                }
                if (sections.length == 1 && fileAttributes.length > 1) {
                    isSectionedHeader = false;
                    for (let k = 0; k < fileAttributes.length - 1; k++) {
                        jsonString += fileAttrNames[k] + ":\"" + fileAttributes[k].replaceAll("\"", "").replaceAll("\:", " ").replaceAll("\;", " ").trim() + "\", ";
                    }
                    jsonString += "ID" + ":\"" + "ignore" + "\", ";
                    jsonString += fileAttrNames[fileAttributes.length - 1] + ":\"" + fileAttributes[fileAttributes.length - 1].replaceAll("\"", "").replaceAll("\:", " ").replaceAll("\;", " ").trim() + "\" } ";
                    var key = fileAttributes[0].trim() + "s1"
                    headermap[key] = jsonString;
                }
            } else {
                var sectionAttributes = section.split("<sep/>");
                for (var k = 0; k < fileAttributes.length; k++) {
                    jsonString += fileAttrNames[k] + ":\"" + fileAttributes[k].replaceAll("\"", "").replaceAll("\:", " ").replaceAll("\;", " ").trim() + "\", ";
                }
                for (var l = 0; l < sectionAttrNames.length - 1; l++) {
                    jsonString += sectionAttrNames[l] + ":\"" + sectionAttributes[l].replaceAll("\"", "").replaceAll("\:", " ").replaceAll("\;", " ").trim() + "\", ";
                }
                if (hdrProps.length > 1)
                    jsonString += sectionAttrNames[sectionAttrNames.length - 1] + ":\"" + sectionAttributes[sectionAttrNames.length - 1].replaceAll("\:", " ").replaceAll("\;", " ").trim() + "\" }";
                var key = fileAttributes[0].trim() + sectionAttributes[0].trim()
                headermap[key] = jsonString;

            }
        }
    }
    console.log("Header Download Finished");

    localStorage.setItem(document.getElementById("corpusSelect").value + "_headers", JSON.stringify(headermap));
    buildConcMetadata();
}

function dataProcess(data, keyword) {
    let contextSize = document.getElementById("ContextSize").value;
    // var startTime = performance.now()
    w2ui['grid'].clear();
    var countWords = [{}, {}, {}, {}, {}, {}, {}, {}, {}];

    var countWordsTot = {}
    var wordOrder = [];
    var scrolpos = 0;

    var concJSON;
    concJSON = JSON.stringify(data.split("\n").map(x => ({text: x})))
    var concobj = JSON.parse(concJSON);
    var leftctx = "";
    var keywordctx = "";
    var rightctx = "";
    var fns = "";
    indextoremove = [];
    mosaicIndextoremove = new Set();
    //sorting setup
    // if (sortClick) {
    //     concobj = concrdance;
    // }else {

    for (var i = 1; i < concobj.length - 1; i++) {
        conc = concobj[i]['text'].split("|")
        conc[3] = conc.slice(3).join('|');

        var outkey = ""
        if (keyword.includes("*") || keyword.includes("-") || keyword.match(/\".+?\"/g)) {
            splitKeyword = conc[3].slice(contextSize, conc[3].length).trim().split(' ')[0].split("/")[0];
            outkey = splitKeyword;
        } else if (keyword.includes("+")) {
            splitKeyword = conc[3].slice(contextSize, conc[3].length).trim().split(' ')[0].split("/")[0];
            // outkey = splitKeyword.replaceAll(/[.,\/#!$%\^&\*;?:\-{}\"\'=\>_`\‘\"~\<()]/g, "");
            outkey = splitKeyword;
        } else {
            splitKeyword = conc[3].slice(contextSize, conc[3].length).trim().split(' ')[0].split("-")[0].split("/")[0];
            outkey = splitKeyword;
        }
        var fn = conc[0].split("/")
        var section = conc[2];
        fn = fn[fn.length - 1];
        var lftWordtokens = conc[3].slice(0, contextSize).trim().toLowerCase().split(' ');

        let rightindex = parseInt(contextSize) + splitKeyword.length;


        var rightWordtokens = conc[3].slice(rightindex, conc[3].length).trim().toLowerCase().split(' ');
        var leftincrement = 0;
        var rightincrement = 0;
        rightWordtokens = rightWordtokens.filter(item => item);
        lftWordtokens = lftWordtokens.filter(item => item);
        if (lftWordtokens.length < 7) {
            for (let j = lftWordtokens.length; j < 7; j++) {
                lftWordtokens.unshift("zzzz")
            }
        }
        if (rightWordtokens.length < 7) {
            for (let j = rightWordtokens.length + 1; j < 7; j++) {
                rightWordtokens.push("zzzez")
            }
        }
        if (section == "na") {
            section = "s1";
        }

        if ((removedViaMetafacet.has(fn) || removedViaMetafacet.has(fn + section))) {
            indextoremove.push(i);
        }


        for (let j = 1; j < 7; j++) {
            var dontSkipleft = 1;
            var dontSkipright = 1;

            if (j - 1 + rightincrement < rightWordtokens.length && !(rightWordtokens[j - 1 + rightincrement] === '')) {
                while (j - 1 + rightincrement < rightWordtokens.length && rightWordtokens[j - 1 + rightincrement].replaceAll(punctuationRegex, "").length === 0) {
                    rightincrement += 1;
                    if (j - 1 + rightincrement > rightWordtokens.length) {
                        dontSkipright = 0;
                        break;
                    }
                }
            }
            if (lftWordtokens.length - j - leftincrement > 0) {
                while (lftWordtokens.length - j - leftincrement > 0 && lftWordtokens[lftWordtokens.length - j - leftincrement].replaceAll(punctuationRegex, "").length === 0) {
                    leftincrement += 1;
                    if (lftWordtokens.length - j - leftincrement < 0) {
                        dontSkipleft = 0;
                        break;
                    }
                }
            }
            if (dontSkipleft) {
                if (lftWordtokens.length - j - leftincrement >= 0) {
                    concobj[i]['left' + j] = lftWordtokens[lftWordtokens.length - j - leftincrement].replaceAll(punctuationRegex, "").trim().toLowerCase();
                }
            }
            if (dontSkipright) {
                if (j - 1 + rightincrement < rightWordtokens.length && !(rightWordtokens[j - 1 + rightincrement] === '')) {
                    concobj[i]['right' + j] = rightWordtokens[j - 1 + rightincrement].replaceAll(punctuationRegex, "").trim().toLowerCase();
                }
            }


            conc = concobj[i]['text'].split("|")
            conc[3] = conc.slice(3).join('|');
            concobj[i]['filename'] = fn;
            var checkbox = document.getElementById('checkIgnorePunctuation');

            concobj[i]['keyword'] = splitKeyword.replaceAll(punctuationRegex, "").trim().toLowerCase();
            // console.log( splitKeyword.replaceAll(/[.,\/#!“$%\^&\*;?:\-{}"'\'=_\>`\‘\"~\<(’)”—…–]/g, "").trim() +"ff")

        }
    }
    //removal of metafacet selections
    for (var l = indextoremove.length - 1; l >= 0; l--)
        concobj.splice(indextoremove[l], 1);

    for (var i = 0; i < concobj.length; i++) {
        concobj[i]['id'] = i
    }

    //(a, b) => a.gsize == b.gsize ? a.glow - b.glow : a.gsize - b.gsize
    // concobj.sort((a, b) => (a[sortpos] > b[sortpos]) ? 1 : -1)
    concobj.sort(function (objA, objB) {
        var sortArguments = [sort1pos, sort2pos, sort3pos]

        var result = 0;
        for (var argIndex = 0; argIndex < sortArguments.length && result === 0; argIndex++) {
            var propertyName = sortArguments[argIndex];
            if (objA[propertyName] === undefined) {
                tempA = "zzzzzzzzzzzzzz"
            } else {
                tempA = objA[propertyName]
            }

            if (objB[propertyName] === undefined) {
                tempB = "zzzzzzzzzzzzz"
            } else {
                tempB = objB[propertyName]
            }
            result = (tempA < tempB) ? -1 : (tempA > tempB) ? 1 : 0;
        }
        return result;
    });

    //sort
    concrdance = concobj
    // var endTime = performance.now()
    // console.log(`Call to sort conc took ${endTime - startTime} milliseconds`)

    var firstpos = false;
    for (var i = 0; i < concobj.length - 2; i++) {
        var lineshighlight = false;

        var color = 'white'// i % 2===0 ? "lightgrey": "grey";
        conc = concobj[i]['text'].split("|")
        conc[3] = conc.slice(3).join('|');
        var outkey = ""
        if (keyword.includes("*") || keyword.includes("-") || keyword.match(/\".+?\"/g)) {
            splitKeyword = conc[3].slice(contextSize, conc[3].length).trim().split(' ')[0].split("/")[0];
            outkey = splitKeyword;
        } else if (keyword.includes("+")) {
            splitKeyword = conc[3].slice(contextSize, conc[3].length).trim().split(' ')[0].split("/")[0];
            outkey = splitKeyword;//.replaceAll(punctuationRegex, "");
        } else {
            splitKeyword = conc[3].slice(contextSize, conc[3].length).trim().split(' ')[0].split("-")[0].split("/")[0];
            outkey = splitKeyword.split("-")[0];
        }
        var fn = conc[0].split("/")
        var section = conc[2];
        var posInFile = conc[1];
        fn = fn[fn.length - 1];
        var lftWordtokens = conc[3].slice(0, contextSize).trim().split(' ');
        var rightWordtokens = conc[3].slice((parseInt(contextSize) + splitKeyword.length), conc[3].length).trim().split(' ');
        var leftincrement = 0;
        var rightincrement = 0;
        rightWordtokens = rightWordtokens.filter(item => item);
        lftWordtokens = lftWordtokens.filter(item => item);
        for (let j = 1; j < 7; j++) {
            var dontSkipleft = 1;
            var dontSkipright = 1;
            if (j - 1 + rightincrement < rightWordtokens.length && !(rightWordtokens[j - 1 + rightincrement] === '')) {
                while (j - 1 + rightincrement < rightWordtokens.length && rightWordtokens[j - 1 + rightincrement].replaceAll(punctuationRegex, "").length === 0) {
                    rightincrement += 1;
                    if (j - 1 + rightincrement > rightWordtokens.length) {
                        dontSkipright = 0;
                        break;
                    }
                }
            }
            if (lftWordtokens.length - j - leftincrement > 0) {
                while (lftWordtokens.length - j - leftincrement > 0 && lftWordtokens[lftWordtokens.length - j - leftincrement].replaceAll(punctuationRegex, "").length === 0) {
                    leftincrement += 1;
                    if (lftWordtokens.length - j - leftincrement < 0) {
                        dontSkipleft = 0;
                        break;
                    }
                }
            }
            if (dontSkipleft) {
                if (lftWordtokens.length - j - leftincrement >= 0) {
                    if (keyword.includes("+") && (lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex, "") === (keyword.split("+")[0]))) {
                        if ("left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex, "") === Mosaicword) {
                            lftWordtokens[lftWordtokens.length - j - leftincrement] = "<b><span style=\"color:purple\" class='left" + j + " left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex2, "") + " kwhilight'>" + lftWordtokens[lftWordtokens.length - j - leftincrement] + "</span></b>"
                            if (firstpos === false) {
                                scrolpos = i;
                                firstpos = true;
                            }
                            lineshighlight = true;
                        } else {
                            if (sort1pos === ('left' + j)) {
                                lftWordtokens[lftWordtokens.length - j - leftincrement] = "<b><span style=\"color:red\" class='left" + j + " left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex2, "") + " kwhilight'>" + lftWordtokens[lftWordtokens.length - j - leftincrement] + "</span></b>"
                            }
                            if (sort2pos === ('left' + j))
                                lftWordtokens[lftWordtokens.length - j - leftincrement] = "<b><span style=\"color: #9932cc\" class='left" + j + " left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex2, "") + " kwhilight'>" + lftWordtokens[lftWordtokens.length - j - leftincrement] + "</span></b>"
                            if (sort3pos === ('left' + j)) {
                                lftWordtokens[lftWordtokens.length - j - leftincrement] = "<b><span style=\"color:#4997d0\" class='left" + j + " left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex2, "") + " kwhilight'>" + lftWordtokens[lftWordtokens.length - j - leftincrement] + "</span></b>"
                            } else {
                                lftWordtokens[lftWordtokens.length - j - leftincrement] = "<span class='left" + j + " left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex2, "") + " kwhilight'>" + lftWordtokens[lftWordtokens.length - j - leftincrement] + "</span>"
                            }
                        }
                        // lftWordtokens[lftWordtokens.length - j - leftincrement] = "<span class='left" + j + " left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(/[.,\/#!$%\^“&\*;?\':\-{}=_\>`~\<()]/g, "") + " kwhilight'>" + lftWordtokens[lftWordtokens.length - j - leftincrement] + "</span>"

                    } else {
                        if ("left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex, "") === Mosaicword) {
                            lftWordtokens[lftWordtokens.length - j - leftincrement] = "<b><span style=\"color:purple\" class='left" + j + " left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex2, "") + "'>" + lftWordtokens[lftWordtokens.length - j - leftincrement] + "</span></b>"
                            if (firstpos === false) {
                                scrolpos = i;
                                firstpos = true;
                            }
                            lineshighlight = true

                        } else {
                            if (sort1pos === ('left' + j))
                                lftWordtokens[lftWordtokens.length - j - leftincrement] = "<b><span style=\"color:red\" class='left" + j + " left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex2, "") + "'>" + lftWordtokens[lftWordtokens.length - j - leftincrement] + "</span></b>"
                            if (sort2pos === ('left' + j))
                                lftWordtokens[lftWordtokens.length - j - leftincrement] = "<b><span style=\"color: #9932cc\" class='left" + j + " left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex2, "") + "'>" + lftWordtokens[lftWordtokens.length - j - leftincrement] + "</span></b>"
                            if (sort3pos === ('left' + j)) {
                                lftWordtokens[lftWordtokens.length - j - leftincrement] = "<b><span style=\"color:#4997d0\" class='left" + j + " left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex2, "") + "'>" + lftWordtokens[lftWordtokens.length - j - leftincrement] + "</span></b>"
                            } else {
                                lftWordtokens[lftWordtokens.length - j - leftincrement] = "<span class='left" + j + " left" + j + lftWordtokens[lftWordtokens.length - j - leftincrement].toLowerCase().replaceAll(punctuationRegex2, "") + "'>" + lftWordtokens[lftWordtokens.length - j - leftincrement] + "</span>"
                            }
                        }
                    }
                }
            }
            // if(rightWordtokens[j - 1 + rightincrement] == undefined)
            //    rightWordtokens[j - 1 + rightincrement] ="zzEmptyContext"

            if (dontSkipright) {
                if (j - 1 + rightincrement < rightWordtokens.length && !(rightWordtokens[j - 1 + rightincrement] === '')) {
                    if ("right" + j + rightWordtokens[j - 1 + rightincrement].toLowerCase().replaceAll(punctuationRegex, "") === Mosaicword) {
                        if (firstpos === false) {
                            scrolpos = i;
                            firstpos = true;
                        }
                        lineshighlight = true
                        rightWordtokens[j - 1 + rightincrement] = " <b><span style=\"color:purple\" class='right" + j + " right" + j + rightWordtokens[j - 1 + rightincrement].toLowerCase().replaceAll(punctuationRegex2, "") + "'>" + rightWordtokens[j - 1 + rightincrement] + "</span></b>";
                    } else {
                        if (sort1pos === ('right' + j))
                            rightWordtokens[j - 1 + rightincrement] = "<b><span style=\"color:red\" class='right" + j + " right" + j + rightWordtokens[j - 1 + rightincrement].toLowerCase().replaceAll(punctuationRegex2, "") + "'>" + rightWordtokens[j - 1 + rightincrement] + "</span></b>";
                        if (sort2pos === ('right' + j))
                            rightWordtokens[j - 1 + rightincrement] = "<b><span style=\"color: #9932cc\" class='right" + j + " right" + j + rightWordtokens[j - 1 + rightincrement].toLowerCase().replaceAll(punctuationRegex2, "") + "'>" + rightWordtokens[j - 1 + rightincrement] + "</span></b>";
                        if (sort3pos === ('right' + j)) {
                            rightWordtokens[j - 1 + rightincrement] = "<b><span style=\"color:#4997d0\" class='right" + j + " right" + j + rightWordtokens[j - 1 + rightincrement].toLowerCase().replaceAll(punctuationRegex2, "") + "'>" + rightWordtokens[j - 1 + rightincrement] + "</span></b>";
                        } else {
                            rightWordtokens[j - 1 + rightincrement] = "<span class='right" + j + " right" + j + rightWordtokens[j - 1 + rightincrement].toLowerCase().replaceAll(punctuationRegex2, "") + "'>" + rightWordtokens[j - 1 + rightincrement] + "</span>";
                        }
                    }
                }
            }
        }
        var leftSideHtml = lftWordtokens.join(" ");
        var rightSideHtml = rightWordtokens.join(" ");
        var bothcontexts = leftSideHtml + " " + rightSideHtml;
        var mosaicRemoval = false;
        keywordctxhtml = outkey;
        removedViaMosaic.forEach(element => {
            if (bothcontexts.includes(element)) {
                mosaicRemoval = true;
                mosaicIndextoremove.add(i)
                // firstpos = false;
            }
            if (element.includes("keyword") && keywordctxhtml.toLowerCase().replaceAll(punctuationRegex2, "") == element.replace("keyword", "").toLowerCase()) {
                mosaicRemoval = true;
                mosaicIndextoremove.add(i)
            }
        })

        rightSideHtml = rightSideHtml.replaceAll('&amp;', '&')//.replaceAll('<visual>','').replaceAll('<caption>', '').replaceAll('image','image id =img'.concat(i)) ; //.replaceAll('\uri ','src ');
        leftSideHtml = leftSideHtml.replaceAll('&amp;', '&')//.replaceAll('<visual>','').replaceAll('<caption>', '').replaceAll('image','image id =img'.concat(i)); //.replaceAll('uri ','src ');

        if (markdowSelect === "yes") {// Image in concordance
            stripedfn = fn.split(".")[0]
            let fileimages = fn2imageMap.get(stripedfn)
            var j = i;
            let imgDistance = document.getElementById("IMGDistance").value;
            for (const fileimagesKey in fileimages) {
                var imgsrc = (window.API_BASE_URL || 'https://genealogies.mvm.ed.ac.uk') + '/omc/headers/' + fileimages[fileimagesKey][0]
                var imgURI = "<img src=\"" + imgsrc + "\" alt=\"img from right context\" width=\"20\" height=\"20\">";
                var link = ' <a target=\"_blank\" onmouseover=\"showImage(\'grid_grid_data_' + (j - 1) + '_2\',\'' + imgsrc + '\')\" onmouseout=\"hideImage(\'grid_grid_data_' + (j - 1) + '_2\')\" >';
                let posInFileInt = parseInt(posInFile);
                let imgInFileInt = parseInt(fileimages[fileimagesKey][1]);
                let imgOffset = posInFileInt - imgInFileInt;
                if (imgOffset < 0 && (imgOffset > (imgDistance * -1)))
                    leftSideHtml += link + imgURI + "</a>"
                if (imgOffset > 0 && (imgOffset <= imgDistance))
                    rightSideHtml = link + imgURI + "</a>" + rightSideHtml
            }
        }

        // console.log(fn2imageMap.get(stripedfn))

        // const regexp = /uri=".*?\.(?:png|jpg|svg)["|\s]/g;
        // const regexp2 = /\sid\s.*?(-)/g;
        // const regexp3 = /\sid\s.*?(\.)/g;
        // const array = [...leftSideHtml.matchAll(regexp)];
        // const rarray = [...rightSideHtml.matchAll(regexp)];


        // if(array.length>0){
        //     var imgURI =array[0][0].replaceAll("uri=\"","src=\"https://genealogies.mvm.ed.ac.uk/omc/headers/")
        //     var link = ' <a target=\"_blank\" onmouseover=\"showImage(\'grid_grid_data_'+(j-1)+'_2\',\''+imgURI.replaceAll("\"","").replace("src=","")+'\')\" onmouseout=\"hideImage(\'grid_grid_data_' + (j-1) + '_2\')\" ' + array[0][0].replaceAll("uri=\"","href=\"https://genealogies.mvm.ed.ac.uk/omc/headers/")+'\" >';
        //     // leftSideHtml += link + '<img src alt="img from left context" width="20" height="20"></a>'.replace("src",imgURI+"\"") + "</a>";
        //     // leftSideHtml =  leftSideHtml.replaceAll(regexp2,"").replaceAll("\">", "");
        //     if(regexp2.test(link)){
        //         leftSideHtml = leftSideHtml + link.replaceAll(regexp2,"-") +'<img src alt="img from left context" width="20" height="20"></a>'.replace("src",imgURI.replaceAll(regexp2,"-")+"\"") + "</a>" ;
        //     }else{
        //          if(regexp3.test(link)){
        //              leftSideHtml = leftSideHtml + link.replaceAll(regexp3,".") +'<img src alt="img from right context" width="20" height="20"></a>'.replace("src",imgURI.replaceAll(regexp3,".")+"\"") + "</a>" ;
        //          }else{
        //              leftSideHtml =leftSideHtml + link + '<img src alt="img from right context" width="20" height="20"></a>'.replace("src",imgURI+"\"") + "</a>" ;
        //          }
        //     }
        // }
        // if(rarray.length>0){
        //     var imgURI =rarray[0][0].replaceAll("uri=\"","src=\"https://genealogies.mvm.ed.ac.uk/omc/headers/")
        //     var link = ' <a target=\"_blank\" onmouseover=\"showImage(\'grid_grid_data_'+(j-1)+'_2\',\''+imgURI.replaceAll("\"","").replace("src=","")+'\')\" onmouseout=\"hideImage(\'grid_grid_data_' + (j-1) + '_2\')\" ' + rarray[0][0].replaceAll("uri=\"","href=\"https://genealogies.mvm.ed.ac.uk/omc/headers/")+'\" >';
        //     if(regexp2.test(link)){
        //         rightSideHtml = link.replaceAll(regexp2,"-") + '<img src alt="img from right context" width="20" height="20"></a>'.replace("src",imgURI.replaceAll(regexp2,"-")+"\"") + "</a>" +rightSideHtml;
        //     }else{
        //          if(regexp3.test(link)){
        //              rightSideHtml = link.replaceAll(regexp3,".") + '<img src alt="img from right context" width="20" height="20"></a>'.replace("src",imgURI.replaceAll(regexp3,".")+"\"") + "</a>" +rightSideHtml;
        //          }else{
        //              rightSideHtml = link + '<img src alt="img from right context" width="20" height="20"></a>'.replace("src",imgURI+"\"") + "</a>" +rightSideHtml;
        //          }
        //     }
        // }


        //setting the scroll window
        if (sortpos == "keyword" && keywordctxhtml.toLowerCase().replaceAll(punctuationRegex2, "") == Mosaicword.replace("keyword", "").toLowerCase()) {
            if (firstpos === false) {
                scrolpos = i;
                firstpos = true;
            }
            keywordctxhtml = "<b><span style=\"color:purple;background-color:lightyellow;\" class='kwhilight' >" + outkey + "</span></b>";
        }

        //empty context errors
        if (lftWordtokens.length === 0) {
            leftSideHtml = "<div style='color: transparent;'>zz</div>"
        }
        if (rightWordtokens.length === 0) {
            rightSideHtml = "<div style='color: transparent;'>zz</div>"
        }
        if (keywordctxhtml.length === 0) {
            keywordctxhtml = ""
        }

        // console.log(concobj[i]["id"])
        // console.log(removedViaDelete)
        // console.log(fn+i)
        // console.log(removedViaDelete.has(concobj[i]["id"].toString()))
        if (!removedViaDelete.has(concobj[i]["id"].toString()) && !mosaicRemoval) {
            if (lineshighlight) {
                if ((toberemovedViaMetafacet.has(fn) || toberemovedViaMetafacet.has(fn + section))) {
                    grid.records.push({
                        recid: i,
                        filename: conc[0],
                        posInFile: posInFile,
                        section: section,
                        sid: fn + i,
                        tablefname: "<div style=\"border:thin solid red;background-color:lightyellow;color:red;\" " + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + "  concord \" " + " onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >  &nbsp  &nbsp " + fn + " &nbsp</div> ",
                        tableLeftCtx: "<div style=\"border:thin solid red;background-color:lightyellow\" " + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + " \"  onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + leftSideHtml + ' </div> ',
                        tablekeyword: "<div style=\"border:thin solid red;background-color:lightyellow\" " + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + " \" onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + keywordctxhtml + '</div> ',
                        tableRightCtx: "<div style=\"border:thin solid red;background-color:lightyellow\" " + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + " \" onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + rightSideHtml.replaceAll("> >", "") + ' </div> ',
                        w2ui: {"style": "background-color: lightyellow"}
                    });
                } else {
                    grid.records.push({
                        recid: i,
                        filename: conc[0],
                        posInFile: posInFile,
                        section: section,
                        sid: fn + i,
                        tablefname: "<div style=\"background-color:lightyellow;color:red;\" " + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + "  concord \" " + " onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >  &nbsp  &nbsp " + fn + " &nbsp</div> ",
                        tableLeftCtx: "<div style=\"background-color:lightyellow\" " + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + " \"  onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + leftSideHtml + ' </div> ',
                        tablekeyword: "<div style=\"background-color:lightyellow\" " + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + " \" onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + keywordctxhtml + '</div> ',
                        tableRightCtx: "<div style=\"background-color:lightyellow\" " + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + " \" onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + rightSideHtml.replaceAll("> >", "") + ' </div> ',
                        w2ui: {"style": "background-color: lightyellow"}
                    });
                }

            } else {
                if (section === "na")
                    section = "s1"
                if ((toberemovedViaMetafacet.has(fn) || toberemovedViaMetafacet.has(fn + section))) {
                    grid.records.push({
                        recid: i,
                        filename: conc[0],
                        posInFile: posInFile,
                        section: section,
                        sid: fn + i,
                        tablefname: "<div" + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + "  concord \" " + "style=\"border:thin solid red;background-color:" + color + ";color:red; \" onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >  &nbsp  &nbsp " + fn + " &nbsp</div> ",
                        tableLeftCtx: "<div style=\"border:thin solid red;\"" + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + " \"  onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + leftSideHtml + ' </div> ',
                        tablekeyword: "<div style=\"border:thin solid red;\"" + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + " \" onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + keywordctxhtml + '</div> ',
                        tableRightCtx: "<div style=\"border:thin solid red;\"" + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + " \" onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + rightSideHtml.replaceAll("> >", "") + ' </div> ',
                    });
                } else {
                    grid.records.push({
                        recid: i,
                        filename: conc[0],
                        posInFile: posInFile,
                        section: section,
                        sid: fn + i,
                        tablefname: "<div" + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + "  concord \" " + "style=\"background-color:" + color + ";color:red; \" onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >  &nbsp  &nbsp " + fn + " &nbsp</div> ",
                        tableLeftCtx: "<div" + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + " \"  onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + leftSideHtml + ' </div> ',
                        tablekeyword: "<div" + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + "style=\"background-color:" + color + ";color:blue; \"  \" onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + keywordctxhtml + '</div> ',
                        tableRightCtx: "<div" + " class=\"" + fn + section + " " + fn + " " + concobj[i]["id"] + " concord \" " + " \" onclick=\"clickConc(\' " + conc[0] + "\',\'" + posInFile + "\',\'" + section + "\',\'" + fn + i + "\' )\" >" + rightSideHtml.replaceAll("> >", "") + ' </div> ',
                    });
                }
            }
        }
    }

    function scrolmath() {
        var numbers = Array.from(mosaicIndextoremove);
        const count = numbers.filter(number => number < scrolpos).length;
        return scrolpos - count;
    }

    grid.render('#concbox')
    // w2ui.grid.scrollIntoView(scrolpos);
    setTimeout(function (d) {
        grid.scrollIntoView(scrolmath());
    }, 100)

    // var endTime = performance.now()
    // console.log(`Call to render conc took ${endTime - startTime} milliseconds`)
}

//          Draw Mosaic
var mosaicPositions = ["left4", "left3", "left2", "left1", "keyword", "right1", "right2", "right3", "right4"];
var selectedLanguage = "english";
var stopwords = new Set();
const stopwordsdefault = new Set([
    "i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your", "yours", "yourself", "yourselves",
    "he", "him", "his", "himself", "she", "her", "hers", "herself", "it", "its", "itself", "they", "them", "their",
    "theirs", "themselves", "what", "which", "who", "whom", "this", "that", "these", "those", "am", "is", "are", "was",
    "were", "be", "been", "being", "have", "has", "had", "having", "do", "does", "did", "doing", "a", "an", "the", "and",
    "but", "if", "or", "because", "as", "until", "while", "of", "at", "by", "for", "with", "about", "against", "between",
    "into", "through", "during", "before", "after", "above", "below", "to", "from", "up", "down", "in", "out", "on",
    "off", "over", "under", "again", "further", "then", "once", "here", "there", "when", "where", "why", "how", "all",
    "any", "both", "each", "few", "more", "most", "other", "some", "such", "no", "nor", "not", "only", "own", "same",
    "so", "than", "too", "very", "s", "t", "can", "will", "just", "don", "should", "now"
  ]);

async function dataProcessMosaic(data, keyword) {
        // var startTime = performance.now()
    var language = "";
    console.log("supcorptextbox: "+document.getElementById("supcorptextbox"))
    // handle stopwords list here (check language)
    if (document.getElementById("supcorptextbox") != null)
    {   
        console.log(document.getElementById("supcorptextbox").value);
        language = getLanguage(document.getElementById("supcorptextbox").value);
        if (language !== selectedLanguage) {
            if (language === "" || language === null)
            {
                stopwords = stopwordsdefault;
                selectedLanguage = "english";
            }
            else 
            {
                console.log("File: ../data/${language}.json");
                stopwords = await loadStopwords(language).then(
                    function(value) {return new Set(value);},
                    function(error) {
                        console.error(`Failed to load data/${language}.js`); 
                        return stopwordsdefault;});
                selectedLanguage = language;
            }
        }
    }
    else {
        stopwords = stopwordsdefault;
        selectedLanguage = 'english';
    }
    
    let contextSize = parseInt(document.getElementById("ContextSize").value)

    setTimeout(function (d) {
        $('concbox').scrollLeft(250);
    }, 100)
    document.getElementById("chart").innerHTML = '';

    var countWords = [{}, {}, {}, {}, {}, {}, {}, {}, {}];
    var countWordsTot = {}
    var wordOrder = [];
    var concJSON;
    concJSON = JSON.stringify(data.split("\n").map(x => ({text: x})))
    var concobj = JSON.parse(concJSON);
    for (let l = indextoremove.length - 1; l >= 0; l--)
        concobj.splice(indextoremove[l], 1);

    var leftctx = "";
    var keywordctx = "";
    var rightctx = "";

    for (var i = 1; i < concobj.length - 1; i++) {
        var conc = concobj[i]['text'].split("|")
        conc[3] = conc.slice(3).join('|');
        var fn = conc[0].split("/")
        fn = fn[fn.length - 1];
        concobj[i]['filename'] = fn;
    }

    concobj = concrdance;
    for (var i = 1; i < concobj.length - 1; i++) {

        conc = concobj[i]['text'].split("|")
        conc[3] = conc.slice(3).join('|');
        var section = conc[2];
        if (section == "na") {
            section = "s1";
        }
        fn = conc[0].split("/")
        fn = fn[fn.length - 1];

        if (!removedViaDelete.has(concobj[i]["id"].toString()) && !(removedViaMetafacet.has(fn) || removedViaMetafacet.has(fn + section) || mosaicIndextoremove.has(i))) {
            leftctx += conc[3].slice(0, contextSize) + '<br> ';
            keywordctx += conc[3].slice(contextSize, (contextSize + keyword.length)) + '<br> ';
            rightctx += conc[3].slice((contextSize + keyword.length), conc[3].length) + '<br> ';
            var lftWords = conc[3].slice(0, contextSize).replaceAll(punctuationRegex, "").replaceAll(/\s{2,}/g, " ");
            lftWords = lftWords.toLowerCase().trim();
            lftWords = lftWords.split(' ');
            lftWords = lftWords.slice(-4)
            var firstTimeL = true;
            var firstTimeR = true;
            let templist = []
            for (var k = 0; k < lftWords.length; k++) {
                var val = lftWords[k]
                if (sentencemap[val + (k)] === undefined)
                    templist = templist.concat([i])
                else {
                    if (filterStopwords) {
                        templist = sentencemap[val + (k)];
                    } else {
                        if (firstTimeL) {
                            templist = []
                            sentencemap[val + (k)] = []
                            firstTime = false;
                        }
                        {
                            templist = sentencemap[val + (k)].concat([i]);
                        }

                    }
                }
                sentencemap[val + (k)] = templist;
                if (countWords[k][val] === undefined) {
                    countWords[k][val] = 1;
                    countWordsTot[val] = 1;
                } else {
                    countWords[k][val] = countWords[k][val] + 1;
                    countWordsTot[val] = countWordsTot[val] + 1;
                }
            }


            if (keyword.includes("*") || keyword.includes("-") || keyword.match(/\".+?\"/g)) {
                splitKeyword = conc[3].slice(contextSize, conc[3].length).trim().split(' ')[0].split("/")[0];
            } else if (keyword.includes("+")) {
                splitKeyword = conc[3].slice(contextSize, conc[3].length).trim().split(' ')[0].split("/")[0];
            } else {
                splitKeyword = conc[3].slice(contextSize, conc[3].length).trim().split(' ')[0].split("-")[0].split("/")[0];
            }

            var rightWords = conc[3].slice((contextSize + splitKeyword.length), conc[3].length).replaceAll(punctuationRegex, "")
            rightWords = rightWords.replaceAll(/\s{2,}/g, " ");
            rightWords = rightWords.toLowerCase()
            rightWords = rightWords.split(' ');
            rightWords = rightWords.slice(1, 5)
            templist = []
            for (var j = 0; j < rightWords.length; j++) {
                var val = rightWords[j]
                if (sentencemap[val + (j + 5)] === undefined) {
                    templist = templist.concat([i])
                } else {
                    if (filterStopwords) {
                        // templist =  sentencemap[val + (j + 5)];
                        templist = sentencemap[val + (j + 5)];
                    } else {
                        if (firstTimeR) {
                            templist = []
                            firstTimeR = false;
                        }
                        templist = sentencemap[val + (j + 5)].concat([i]);
                    }
                }
                sentencemap[val + (j + 5)] = templist;

                if (countWords[j + 5][val] === undefined) {
                    countWords[j + 5][val] = 1;
                    countWordsTot[val] = 1;
                } else {
                    countWords[j + 5][val] = countWords[j + 5][val] + 1;
                    countWordsTot[val] = countWordsTot[val] + 1;
                }
            }
            var val = splitKeyword.toLowerCase().replaceAll(punctuationRegex, "")
            if (countWords[4][val] === undefined) {
                countWords[4][val] = 1;
            } else {
                countWords[4][val] = countWords[4][val] + 1;
            }
        }
    }
    // var endTime = performance.now()
    // console.log(`Call to count words took ${endTime - startTime} milliseconds`)

    for (var l = 0; l < countWords.length; l++) {
        var dict = countWords[l]
        var keys = Object.entries(dict).sort((a, b) => b[1] - a[1]).map(el => el[0])
        wordOrder.push(keys)
    }
    //  var endTime = performance.now()
    // console.log(`Call to map keys took ${endTime - startTime} milliseconds`)

    var dicttot = countWordsTot

    //this is for doing stuff with the top n words in the mosaic
    var totkeys = Object.entries(dicttot).sort((a, b) => b[1] - a[1]).map(el => el[0])
    totkeys = totkeys.slice(0, 20)

    var Mwidth = 1800
    var colwidth = 200

    var margin = {top: 50, right: 45, bottom: 80, left: 45}, width = (Mwidth), height = 800;

    svg = d3.select("#chart").classed("svg-container", true)
            .append("svg")
            // Responsive SVG needs these 2 attributes and no width and height attr.
            .attr("preserveAspectRatio", "xMinYMin meet")
            //      .attr("preserveAspectRatio", "none")
            //      .attr("width", "100%")
            .attr("height", "100%")
            .attr("viewBox", "0 0 1900 1050")
            // Class to make it responsive.
            .classed("svg-content-responsive", true)
            // Fill with a rectangle for visualization.
            .append("g")
            .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

    // d3.select('body')
    //   .append('div')
    //   .attr('id', 'tooltip')
    //   .attr('style', 'position: absolute; opacity: 0;');

    //Draw rectangles
    var position = 0;

    //var color = d3.scale.category20();
    var color = ["#ffcc99", "#99bbff", 'steelblue', '#4997D0']

    var frequency_min = (nonlinear($("#slider-range").slider("values", 0)) * 1.0) / 100;
    var frequency_max = (nonlinear($("#slider-range").slider("values", 1)) * 1.0) / 100;

    // used to calculate total of columns
    const sumValues = obj => Object.values(obj).reduce((a, b) => a + b, 0);

    var max = concobj.length - 2;
    document.getElementById("linesreturned").innerHTML = "Lines returned : " + max;

    var selectedRect;
    // var endTime = performance.now()
    // console.log(`Call to box heigths took ${endTime - startTime} milliseconds`)
    for (var col = 0; col < countWords.length; col++) {

        var heigthUsed = 0;
        var order = wordOrder[col]
        var currentCol = countWords[col]
        //remove values under min frequency threshold

        for (var word in currentCol) {
            if ((currentCol[word] * 1.0) / max <= frequency_min) {
                if (col != 4)
                    delete currentCol[word];
            }
            if ((currentCol[word] * 1.0) / max > frequency_max) {
                if (col != 4)
                    delete currentCol[word];
            }
            if (filterStopwords) {
                //stopword removal
                if (stopwords.has(word)) {
                    if (col != 4)
                        delete currentCol[word];
                }
            }
        }

        var colMax = sumValues(countWords[col])
        var parity = 1;
        for (var word = 0; word < order.length; word++) {
            var wordstr = order[word]
            if (wordstr in currentCol) {
                parity++;

                var boxH = currentCol[wordstr]

                //  let totTokes =parseFloat(totalNumTokens);
                //  let Fn =  max * 1.0;
                //  let Fnc = await fetchNumTokensOfTypeInCorpus(document.getElementById("corpusSelect").value,wordstr);
                //  let Fc = (boxH*1.0);
                //
                //  // console.log(wordstr)
                //  // console.log(Fnc)
                //  // console.log(Fc)
                //  // console.log(fn)
                //
                //  // Z score calculation
                // let p = Fc / ( totTokes - Fn );
                // let E = p * Fn;
                // // //Yeats correction
                //  let zFnc = Fnc - 0.5;
                //  if(Fnc <E)
                //      zFnc =  Fnc + 0.5;
                //  let Z =  (zFnc -E) / Math.sqrt(E*(1-p));
                // // //default
                //  let tempZscore =Z;

                var boxWidth = ((col + 1) * (colwidth) - (col * colwidth));
                var boxHeigth = 1000 * ((1.0 * boxH) / colMax);
                var rects = svg.append('rect')
                        .attrs({
                            x: col * colwidth,
                            y: heigthUsed,
                            width: boxWidth,
                            height: boxHeigth
                        })
                        .attr("id", "s" + col.toString() + wordstr)
                        .attr("column", col)
                        .attr("word", wordstr)
                        .attr("count", boxH)
                        .attr("sentences", sentencemap[wordstr + col])
                        //.attr("freq", Math.round( 10000 * ((1.0 * boxH) / max)) /100.0)
                        .attr("freq", Math.round(10000 * ((1.0 * boxH) / max)) / 100.0)
                        //.attr("zscore", tempZscore)
                        //.attr("MI", (Fnc*totTokes)/(Fn*Fc))
                        // .attr("oldVal", function (d) {
                        //    return oldRects === null ? null : oldRects })
                        .attr("memcol", function (d) {
                            return col === 4 ? 'steelblue' : totkeys.includes(wordstr) ? color[0 + ((parity + ((col + 1) % 2)) % 2)] : color[0 + ((parity + ((col + 1) % 2)) % 2)];
                        }).style("stroke", 'black')
                        .style("stroke-width", .1)
                        .style("fill", function (d) {
                            return col === 4 ? color[2 + ((parity + ((col + 1) % 2)) % 2)] : totkeys.includes(wordstr) ? color[0 + ((parity + ((col + 1) % 2)) % 2)] : color[0 + ((parity + ((col + 1) % 2)) % 2)];
                        }).on("click", async function (d) {
                    if (d3.event.shiftKey) {
                        removedViaMosaic.add(mosaicPositions[d3.select(this).attr("column")] + d3.select(this).attr("word"))
                        oldRects = svg;
                        setTimeout(await dataProcess(currentData, currentKeyword), 20);
                        setTimeout(await redrawMosaic(), 20);
                        document.getElementById("linesreturned").innerHTML = "Lines returned : " + grid.records.length;

                    } else {
                        let thisClick = this;
                        svg.selectAll('rect').each(function (d) {
                            d3.select(this).style("fill", d3.select(this).attr("memcol"))
                        })
                        let sentences2Highlight = thisClick.getAttribute("sentences")
                        if (oldRects !== null) {
                            sentences2Highlight = oldRects.select("#" + thisClick.getAttribute("id"));
                            sentences2Highlight = sentences2Highlight.attr("sentences");
                        }
                        if (!!sentences2Highlight) {
                            sentences2Highlight = sentences2Highlight.split(',')
                            for (let i = 0; i < sentences2Highlight.length; i++) {
                                let sentenceNum = sentences2Highlight[i];
                                svg.selectAll('rect')
                                        .each(function (d) {

                                            let sentenceSet = this.getAttribute("sentences");
                                            if (oldRects !== null) {
                                                let fg = oldRects.select("#" + this.id);
                                                sentenceSet = fg.attr("sentences");
                                            }
                                            if (!!sentenceSet) { //&& thisColumn !== clickedColumn
                                                sentenceSet = sentenceSet.split(',');
                                                sentenceSet = new Set(sentenceSet)
                                                if (sentenceSet.has(sentenceNum) && !removedViaMosaic.has(sentenceNum) && !removedViaDelete.has(sentenceNum)) {
                                                    // d3.select(this).style("fill", "white");
                                                }
                                            }
                                        });
                            }
                        }
                        d3.select(selectedRect).style("fill", d3.select(this).attr("memcol"));

                        d3.select(selectedRect).style("stroke", 'black')
                                .style("stroke-width", .1);

                        d3.select(this).style("stroke", 'black')
                                .style("stroke-width", 2);

                        d3.select(this).style("fill", "white");
                        selectedRect = this;

                        let concordancebox = document.getElementById("concbox")
                        concordancebox.innerHTML = "<div class=\"spinner-border text-success d-flex align-items-center justify-content-center\" role=\"status\">" +
                                "  <span class=\"visually-hidden\">Loading...</span>" +
                                "</div>";

                        concordancebox.style.display = 'none';
                        concordancebox.style.display = 'block';
                        setTimeout(await ProcessMosaicClick(mosaicPositions[d3.select(this).attr("column")], mosaicPositions[d3.select(this).attr("column")] + d3.select(this).attr("word")), 10);

                        // let fnfn = document.getElementById("filename")
                        // fnfn.innerHTML = "<br><br><h2>Loading Concordance          </h2>";
                        // fnfn.parentElement.style.display = 'none';
                        // fnfn.parentElement.style.display = 'block';
                        // let lctx = document.getElementById("leftconc")
                        // lctx.innerHTML = "";
                        // let rttx = document.getElementById("rightconc")
                        // rttx.innerHTML = "";
                    }
                })
                        .on("mousemove", function (d) {
                            tooltip.style("left", d3.event.pageX - 50 + "px")
                                    .style("top", d3.event.pageY - 70 + "px")
                                    .style("display", "inline-block")
                                    .html("Keyword : " + d3.select(this).attr("word") + "<br>"
                                            + "Count : " + d3.select(this).attr("count") + "  "
                                            + "Frequency : " + d3.select(this).attr("freq") + "<br>");
                        })
                        .on("mouseout", function (d) {
                            tooltip.style("display", "none");
                        });
                ;

                // .style("stroke-color", 'black')
                // .style("stroke-width", 1)
                var adjust = 1;
                if (wordstr.length > 8)
                    adjust = .9;
                if (boxH / colMax > .49)
                    adjust = 0.7;

                svg.append("text")
                        .attr("pointer-events", "none")
                        .attr("x", function (d) {
                            return (col * colwidth) + 95;
                        })
                        .attr("y", function (d) {

                            if (boxHeigth > 12) {
                                var thisWidth = this.getComputedTextLength();
                                scale = (boxWidth / thisWidth);
                                scale = Math.min(scale, boxHeigth);
                            } else {
                                scale = boxHeigth / 1.5;
                            }
                            if (boxHeigth > 700)
                                scale = 0;

                            return heigthUsed + ((1000 * ((1.0 * boxH) / colMax)) / 2) + scale / 4;
                        })
                        .attr("boxH", function (d) {
                            return boxH;
                        })
                        .attr("id", "st" + col.toString() + wordstr)
                        .style("text-anchor", "middle")
                        .style("font-size", "1px")
                        // .style("font-size", function (d) {
                        //   return Math.round(col === 4 ? 24 : wordstr.length>5 ? (adjust * 120 * ((1.0 * boxH) / colMax)) : (adjust* 190 * ((1.0 * boxH) / colMax)));
                        // })
                        .attr("opacity", function (d) {
                            return (1000 * ((1.0 * boxH) / colMax)) > 12 ? 1 : 0;
                        })
                        .style("fill", "black")
                        .text(wordstr)
                        .style("font-size", function (d) {
                            if (boxHeigth > 12) {
                                var thisWidth = this.getComputedTextLength()
                                scale = (boxWidth / thisWidth)
                                scale = Math.min(scale, boxHeigth);
                            } else {
                                scale = boxHeigth / 1.5;
                            }
                            return scale - 2 + "px";
                        });
                heigthUsed += 1000 * ((1.0 * boxH) / colMax);
            }
        }
    }
    // var endTime = performance.now()
    // cl(`Call to end mosaic took ${endTime - startTime} milliseconds`)
}


function getLanguage() {
     const query = document.getElementById("supcorptextbox").value
  // Define the regex pattern to capture the language between %27 (URL encoding for ') and extract the value.
     const regex = /@language=%27([^%27]+)%27/;

  //  Match the regex pattern with the input
     const match = query.match(regex);

  // If a match is found, return the language in lowercase; otherwise, return null
     if (match) {
         return match[1].toLowerCase();  // Return the language in lowercase
  }      
        else {
        return null;  // In case no match is found     
  }
}


// Function to load the stopwords JSON based on the selected language
async function loadStopwords(language) {
    const lanfile = `data/${language}.json`;
    console.log("File: "+lanfile);
    try {
        // Dynamically construct the filename (e.g., english.json)
        
        const response = await fetch(lanfile);
       
        if (!response.ok) {
            throw new Error(`Error: ${response.statusText}`);
        }

        // Parse the JSON response and directly assign the stopwords to the stopwords variable
        const {stopwords: stopwordsArray} = await response.json();

        // Now, stopwords is directly set from the file content
        //stopwords = new Set(stopwordsArray);

        console.debug("Stopwords loaded.");
        return stopwordsArray;
    } catch (error) {
        console.error("Failed to load stopwords:", error);
        return null;  // Optionally return null or some default value if loading fails
    }
}

//metafacet
async function buildConcMetadata() {

    document.getElementById("metatextbox").innerHTML = "";
    metasvg.selectAll("*").remove();
    spinMeta.classList.remove("d-none");
    // metasvg.innerHTML = "<div class=\"spinner-border text-success d-flex align-items-center justify-content-center\" role=\"status\">" +
    //                               "  <span class=\"visually-hidden\">Loading...</span>" +
    //                               "</div>";
    toRemoveAtts = new Set();
    attrSelected = "Language";
    json = "[";
    for (let i = 1; i < concrdance.length; i++) {
        var next = concrdance[i];
        var attributes = next.text.split("|")
        if (attributes.length <= 1)
            continue;
        var fn = attributes[0].split(".")[0].split("/");
        fn = fn[fn.length - 1]
        var section = "s1"
        if (isSectionedHeader) {
            section = attributes[2];
        }
        if (!removedViaDelete.has(i.toString())) {
            var key = fn + section;
            json += headermap[key] + ",";
        }
    }
    json = json.replaceAll(/(^,)|(,$)/g, "");
    json += "]"
    let result = Function("return " + json)();
    await loadData(result);
}

var metasvg,
        defs,
        gBrush,
        brush,
        main_xScale,
        metafdata,
        mini_xScale,
        main_yScale,
        mini_yScale,
        main_yZoom,
        main_xAxis,
        main_yAxis,
        mini_width,
        textScale,
        numConclines,
        dropdown,  
        initdata;

var removedKeys = new Set();
var shouldSort = false;
var toRemoveAtts = new Set();
var removeAtts = new Set();
var attrSelected = "Format";

//stores the reordered data so we can extraxt metadata assoiated with attribute keys
var nested;
document.getElementById("chart2").innerHTML = "";
dropdown = d3.select("#chart2").append("div")
        .attr("id", "drop")
        .attr("align", "centre");

//Added only for the mouse wheel
var zoomer = d3.behavior.zoom()
        .on("zoom", null);

var main_margin = {top: 10, right: 10, bottom: 30, left: 190},
        main_width = 700 - main_margin.left - main_margin.right,
        main_height = 450 - main_margin.top - main_margin.bottom;

var mini_margin = {top: 10, right: 10, bottom: 30, left: 10},
        mini_height = 450 - mini_margin.top - mini_margin.bottom;
mini_width = 100 - mini_margin.left - mini_margin.right;

metasvg = d3.select("#chart2").append("svg")
        .attr("class", "svgWrapper")
        .attr("id", "metachart")
        .attr("width", main_width + main_margin.left + main_margin.right + mini_width + mini_margin.left + mini_margin.right)
        .attr("height", main_height + main_margin.top + main_margin.bottom)
        .attr("preserveAspectRatio", "xMinYMin meet")
        //      .attr("preserveAspectRatio", "none")
        //      .attr("width", "100%")
        .attr("height", "100%")
        .attr("viewBox", "0 0 800 450")
        .call(zoomer)
        .on("wheel.zoom", scroll)
        //.on("mousewheel.zoom", scroll)
        //.on("DOMMouseScroll.zoom", scroll)
        //.on("MozMousePixelScroll.zoom", scroll)
        //Is this needed?
        .on("mousedown.zoom", null)
        .on("touchstart.zoom", null)
        .on("touchmove.zoom", null)
        .on("touchend.zoom", null);


let spinMeta = document.createElement("div");
spinMeta.className = "spinner-border text-success d-flex align-items-center justify-content-center";
spinMeta.id = "metSpin";
document.getElementById("chart2").prepend(spinMeta)


var selector = d3.select("#drop")
        .append("select")
        .attr("id", "dropdown")
        .on("change", function (d) {
            selection = document.getElementById("dropdown");
            metasvg.selectAll("*").remove();
            //d3.select("#dropdown").remove();
            attrSelected = selection.value;
            dataProcessMetafacet(selection.value);
        });

var checkbox = d3.select("#drop")
        .append("input")
        .attr("type", "checkbox")
        .attr("id", "cb")
        .attr("name", "cb")
        .on("change", function (d) {
            if (shouldSort === true)
                shouldSort = false
            else
                shouldSort = true;
            selection = document.getElementById("dropdown");
            dataProcessMetafacet(selection.value);

        });
d3.select("#drop")
        .append("label")
        .attr("for", "cb")
        .text("Sort by frequency");


//    var elements = ["Filename","Title", "Collection_Title", "Editor", "Author", "Publication_Date", "Authorship_Date", "Translator",
//        "Source_Date", "Source_Filename", "Source_Language", "Original_Title" ,"Outlet", "Internet_Outlet","Format"];
var elements = ["Filename", "Title", "Collection_Title", "Editor", "Author"];


var tooltip = d3.select("body").append("div").attr("class", "toolTip");


function init() {
    /////////////////////////////////////////////////////////////
    ///////////////// Set-up SVG and wrappers ///////////////////
    /////////////////////////////////////////////////////////////
    selector.selectAll("option").remove();
    selector.selectAll("option")
            .data(elements)
            .enter().append("option")
            .attr("value", function (d) {
                return d;
            })
            .text(function (d) {
                return d;
            });

    selector.property('value', attrSelected);

    var mainGroup = metasvg.append("g")
            .attr("class", "mainGroupWrapper")
            .attr("transform", "translate(" + main_margin.left + "," + main_margin.top + ")")
            .append("g") //another one for the clip path - due to not wanting to clip the labels
            .attr("clip-path", "url(#clip)")
            .style("clip-path", "url(#clip)")
            .attr("class", "mainGroup")


    var miniGroup = metasvg.append("g")
            .attr("class", "miniGroup")
            .attr("transform", "translate(" + (main_margin.left + main_width + main_margin.right + mini_margin.left) + "," + mini_margin.top + ")");

    var brushGroup = metasvg.append("g")
            .attr("class", "brushGroup")
            .attr("transform", "translate(" + (main_margin.left + main_width + main_margin.right + mini_margin.left) + "," + mini_margin.top + ")");

    /////////////////////////////////////////////////////////////
    ////////////////////// Initiate scales //////////////////////
    /////////////////////////////////////////////////////////////

    main_xScale = d3.scale.linear().range([-5, main_width]);
    mini_xScale = d3.scale.linear().range([-5, mini_width]);

    main_yScale = d3.scale.ordinal().rangeBands([-5, main_height], 0.4, 0);
    mini_yScale = d3.scale.ordinal().rangeBands([-5, mini_height], 0.4, 0);

    //Based on the idea from: http://stackoverflow.com/questions/21485339/d3-brushing-on-grouped-bar-chart
    main_yZoom = d3.scale.linear()
            .range([0, main_height])
            .domain([0, main_height]);

    //Create x axis object
    main_xAxis = d3.svg.axis()
            .scale(main_xScale)
            .orient("bottom")
            .ticks(4)
            //.tickSize(0)
            .outerTickSize(0);

    //Add group for the x axis
    d3.select(".mainGroupWrapper").append("g")
            .attr("class", "x axis")
            .attr("transform", "translate(" + 0 + "," + (main_height + 5) + ")");

    //Create y axis object
    main_yAxis = d3.svg.axis()
            .scale(main_yScale)
            .orient("left")
            .tickSize(0)
            .outerTickSize(0);

    //Add group for the y axis
    mainGroup.append("g")
            .attr("class", "y axis")
            .attr("transform", "translate(-5,0)");

    /////////////////////////////////////////////////////////////
    /////////////////////// Update scales ///////////////////////
    /////////////////////////////////////////////////////////////

    //Update the scales
    main_xScale.domain([0, d3.max(metafdata, function (d) {
            return d.values;
        })]);
    mini_xScale.domain([0, d3.max(metafdata, function (d) {
            return d.values;
        })]);
    main_yScale.domain(metafdata.map(function (d) {
        return d.key;
    }));
    mini_yScale.domain(metafdata.map(function (d) {
        return d.key;
    }));

    //Create the visual part of the y axis
    d3.select(".mainGroup").select(".y.axis").call(main_yAxis);
    d3.select(".mainGroupWrapper").select(".x.axis").call(main_xAxis);




    /////////////////////////////////////////////////////////////
    ///////////////////// Label axis scales /////////////////////
    /////////////////////////////////////////////////////////////

    textScale = d3.scale.linear()
            .domain([15, 50])
            .range([12, 6])
            .clamp(true);

    /////////////////////////////////////////////////////////////
    ///////////////////////// Create brush //////////////////////
    /////////////////////////////////////////////////////////////

    //What should the first extent of the brush become - a bit arbitrary this
    var brushExtent = Math.max(0, Math.floor(metafdata.length * .7));

    brush = d3.svg.brush()
            .y(mini_yScale)
            .extent([mini_yScale(metafdata[0].key), mini_height])
            .on("brush", brushmove)
    //.on("brushend", brushend);

    //Set up the visual part of the brush
    gBrush = d3.select(".brushGroup").append("g")
            .attr("class", "brush")
            .call(brush);

    gBrush.selectAll(".resize")
            .append("line")
            .attr("x2", mini_width);

    gBrush.selectAll(".resize")
            .append("path")
            .attr("d", d3.svg.symbol().type("triangle-up").size(20))
            .attr("transform", function (d, i) {
                return i ? "translate(" + (mini_width / 2) + "," + 4 + ") rotate(180)" : "translate(" + (mini_width / 2) + "," + -4 + ") rotate(0)";
            });

    gBrush.selectAll("rect")
            .attr("width", mini_width);

    //On a click recenter the brush window
    gBrush.select(".background")
            .on("mousedown.brush", brushcenter)
            .on("touchstart.brush", brushcenter);

    ///////////////////////////////////////////////////////////////////////////
    /////////////////// Create a rainbow gradient - for fun ///////////////////
    ///////////////////////////////////////////////////////////////////////////

    defs = metasvg.append("defs")

    //Create two separate gradients for the main and mini bar
    createGradient("gradient-rainbow-main", "60%");
    createGradient("gradient-rainbow-mini", "13%");

    //Add the clip path for the main bar chart
    defs.append("clipPath")
            .attr("id", "clip")
            .append("rect")
            .attr("x", -main_margin.left)
            .attr("width", main_width + main_margin.left)
            .attr("height", main_height);

    /////////////////////////////////////////////////////////////
    /////////////// Set-up the mini bar chart ///////////////////
    /////////////////////////////////////////////////////////////

    //The mini brushable bar
    //DATA JOIN
    var mini_bar = d3.select(".miniGroup").selectAll(".bar")
            .data(metafdata, function (d) {
                return d.key;
            });

    //UDPATE
    mini_bar
            .attr("width", function (d) {
                return mini_xScale(d.values);
            })
            .attr("y", function (d, i) {
                return mini_yScale(d.key);
            })
            .attr("height", mini_yScale.rangeBand());

    //ENTER
    mini_bar.enter().append("rect")
            .attr("class", "bar")
            .attr("x", 0)
            .attr("width", function (d) {
                return mini_xScale(d.values);
            })
            .attr("y", function (d, i) {
                return mini_yScale(d.key);
            })
            .attr("height", mini_yScale.rangeBand())
            .style("fill", "#cecec5");

    //EXIT
    mini_bar.exit()
            .remove();

    //Start the brush
    gBrush.call(brush.event);
    brushmove();


    var dragstartPos;
    function dragStart() {
        dragstartPos = d3.mouse(this);
    }

    function dragMove() {
        var p = d3.mouse(this);
        d3.select(".mainGroup").selectAll(".bar")
                .each(function (b) {
                    var shouldRemove = false;
                    var yval = +d3.select(this).attr('y')
                    var shouldremove = false;
                    if (dragstartPos[0] < main_width + main_margin.left + main_margin.right) {
                        if (p[1] > dragstartPos[1])
                            shouldremove = yval > dragstartPos[1] && yval < p[1];
                        if (p[1] < dragstartPos[1])
                            shouldremove = yval < dragstartPos[1] && yval > p[1];
                        if (shouldremove) {
                            var currentColor = "#FAA0A0";
                            var opacity = 0.3;
                            d3.select(this).style("fill", currentColor);
                            d3.select(this).style("opacity", opacity);
                        }
                    }
                });
    }

    function dragEnd() {
        var p = d3.mouse(this);
        d3.select(".mainGroup").selectAll(".bar")
                .each(function (b) {
                    var yval = +d3.select(this).attr('y')
                    var shouldremove = false;
                    if (dragstartPos[0] < main_width + main_margin.left + main_margin.right) {
                        if (p[1] > dragstartPos[1])
                            shouldremove = yval > dragstartPos[1] && yval < p[1];
                        if (p[1] < dragstartPos[1])
                            shouldremove = yval < dragstartPos[1] && yval > p[1];
                        if (shouldremove) {
                            var currentColor = "#FAA0A0";
                            var opacity = 0.3;
                            d3.select(this).style("fill", currentColor);
                            d3.select(this).style("opacity", opacity);
                            remove(b.key);
                        }
                    }

                });
        // vec.redisplay();
    }


    // var dragBehavior = d3.behavior.drag()
    //                      .on("dragstart", dragStart)
    //                      .on("drag", dragMove)
    //                      .on("dragend", dragEnd);
    //
    // metasvg.call(dragBehavior);

}//init

//Function runs on a brush move - to update the big bar chart
function update() {
    /////////////////////////////////////////////////////////////
    ////////// Update the bars of the main bar chart ////////////
    /////////////////////////////////////////////////////////////

    //DATA JOIN
    var bar = d3.select(".mainGroup").selectAll(".bar")
            .data(metafdata, function (d) {
                return d.key;
            });

    //UPDATE
    bar.attr("x", 0)
            .attr("width", function (d) {
                return main_xScale(d.values);
            })
            .attr("y", function (d, i) {
                return main_yScale(d.key);
            })
            .attr("height", main_yScale.rangeBand())
            .on("click", function (d, i) {
                if (d3.event.shiftKey) {
                    d3.select(".mainGroup").selectAll(".bar")
                            .each(function (b) {
                                var shouldRemove = true;
                                var col = (i % 2 == 0) ? "#99bbff" : "#ffcc99";
                                if (b.key === d.key)
                                    shouldRemove = false;
                                var currentColor = shouldRemove ? "#FAA0A0" : col;
                                var opacity = shouldRemove ? 1.0 : 1.0;
                                d3.select(this).style("fill", currentColor);
                                d3.select(this).style("opacity", opacity);
                                shouldRemove ? remove(b.key) : add(b.key);
                            });
                    dataProcess(currentData, currentKeyword);

                } else {
                    var removed = false;
                    var allRemoved = true;
                    nested.map(function (m) {
                        if (m.key === d.key || (d.key === "N/A" && m.key.trim() === "")) {
                            m.values.map(function (v) {
                                if (removedKeys.has(v.Filename + v.ID)) {
                                    removed = true;
                                    for (var key in v) {
                                        if (toRemoveAtts.has(v[key]))
                                            toRemoveAtts.delete(v[key])
                                    }
                                } else {
                                    allRemoved = false;
                                }
                            });
                        }
                        ;
                    });
                    var col = (i % 2 == 0) ? "#99bbff" : "#ffcc99";
                    var colChoice = allRemoved ? col : "#FAA0A0";
                    var currentColor = removed ? col : colChoice;
                    var opacity = allRemoved ? 1.0 : 1.0;
                    d3.select(this).style("fill", currentColor);
                    d3.select(this).style("opacity", opacity);
                    if (d.key === "N/A") {
                        removed ? add("") : remove("");
                    } else {
                        removed ? add(d.key) : remove(d.key);
                    }
                    dataProcess(currentData, currentKeyword);
                }
                // dataProcess(currentData,currentKeyword);
                // vec.redisplay();
                refreshBars()
            })
            .on("mousemove", function (d) {
                wordlist = d.key.split(" ");
                templist = d.key.split(" ");
                let outStr = d.key
                used = 0;
                for (let i = 0; i < wordlist.length; i++) {
                    if (i % 8 == 0) {
                        templist.splice(i + used, 0, "<br>")
                        used += 1;
                    }
                }
                if (used > 0) {
                    outStr = templist.join(" ").trim()
                }


                tooltip.style("left", d3.event.pageX - 120 + "px")
                        .style("top", d3.event.pageY - 120 + "px")
                        .style("display", "inline-block")
                        .html("Number of lines with attribute :<b>" + outStr + " :</b>  " + (d.values)
                                + "<br>Concordance Size : " + numConclines);
            })
            .on("mouseout", function (d) {
                tooltip.style("display", "none");
            });
    ;

    // ENTER
    function refreshBars() {
        bar.enter().append("rect")
                .attr("class", "bar")
                .style("fill", function (d, i) {
                    var removed = false;
                    var allRemoved = true;
                    var numremoved = 0;
                    var numremoved = 0;
                    nested.map(function (m) {
                        if (m.key === d.key) {
                            m.values.map(function (v) {
                                if (removedKeys.has(v.Filename + v.ID)) {
                                    removed = true;
                                } else {
                                    allRemoved = false;
                                }
                            });
                        }
                        ;
                    });

                    var col = (i % 2 == 0) ? "#99bbff" : "#ffcc99";
                    var colChoice = allRemoved ? "#FAA0A0" : col;
                    if (toRemoveAtts.has(d.key))
                        col = "FAA0A0"
                    return col;
                })
                .style("opacity", function (d) {
                    var removed = false;
                    nested.map(function (m) {
                        if (m.key === d.key) {
                            m.values.map(function (v) {
                                if (removedKeys.has(v.Filename + v.ID)) {
                                    removed = true;
                                }
                            });
                        }
                        ;
                    });
                    var opacity = removed ? 1.0 : 1.0;
                    return opacity;
                })
                .attr("x", 0)
                .attr("width", function (d) {
                    return main_xScale(d.values);
                })
                .attr("y", function (d, i) {
                    return main_yScale(d.key);
                })
                .attr("height", main_yScale.rangeBand());

    }
    refreshBars()

    //EXIT
    bar.exit()
            .remove();
}//update

/////////////////////////////////////////////////////////////
////////////////////// Brush functions //////////////////////
/////////////////////////////////////////////////////////////

//First function that runs on a brush move
function brushmove() {

    var extent = brush.extent();

    //Reset the part that is visible on the big chart
    var originalRange = main_yZoom.range();
    main_yZoom.domain(extent);

    /////////////////////////////////////////////////////////////
    ///////////////////// Update the axis ///////////////////////
    /////////////////////////////////////////////////////////////

    //Update the domain of the x & y scale of the big bar chart
    main_yScale.domain(metafdata.map(function (d) {
        return d.key;
    }));
    main_yScale.rangeBands([main_yZoom(originalRange[0]), main_yZoom(originalRange[1])], 0.4, 0);

    //Update the y axis of the big chart
    d3.select(".mainGroup")
            .select(".y.axis")
            .call(main_yAxis)
            .selectAll(".y.axis text")
            .call(wrap, main_yScale.rangeBand());

    /////////////////////////////////////////////////////////////
    /////////////// Update the mini bar fills ///////////////////
    /////////////////////////////////////////////////////////////

    //Update the colors within the mini bar chart
    var selected = mini_yScale.domain()
            .filter(function (d) {
                return (extent[0] - mini_yScale.rangeBand() + 1e-2 <= mini_yScale(d)) && (mini_yScale(d) <= extent[1] - 1e-2);
            });
    //Update the colors of the mini chart - Make everything outside the brush grey
    d3.select(".miniGroup").selectAll(".bar")
            .style("fill", function (d, i) {
                return selected.indexOf(d.key) > -1 ? "#cfcfc4" : "#e0e0e0";
            });

    //Update the label size
    d3.selectAll(".y.axis text")
            .style("font-size", textScale(selected.length));

    //Update the big bar chart
    update();

}//brushmove

/////////////////////////////////////////////////////////////
////////////////////// Click functions //////////////////////
/////////////////////////////////////////////////////////////

//Based on http://bl.ocks.org/mbostock/6498000
//What to do when the user clicks on another location along the brushable bar chart
function brushcenter() {
    var target = d3.event.target,
            extent = brush.extent(),
            size = extent[1] - extent[0],
            range = mini_yScale.range(),
            y0 = d3.min(range) + size / 2,
            y1 = d3.max(range) + mini_yScale.rangeBand() - size / 2,
            center = Math.max(y0, Math.min(y1, d3.mouse(target)[1]));

    d3.event.stopPropagation();

    gBrush
            .call(brush.extent([center - size / 2, center + size / 2]))
            .call(brush.event);

}//brushcenter

/////////////////////////////////////////////////////////////
///////////////////// Scroll functions //////////////////////
/////////////////////////////////////////////////////////////

function scroll() {

    //Mouse scroll on the mini chart
    var extent = brush.extent(),
            size = extent[1] - extent[0],
            range = mini_yScale.range(),
            y0 = d3.min(range),
            y1 = d3.max(range) + mini_yScale.rangeBand(),
            dy = d3.event.deltaY,
            topSection;

    if (extent[0] - dy < y0) {
        topSection = y0;
    } else if (extent[1] - dy > y1) {
        topSection = y1 - size;
    } else {
        topSection = extent[0] - dy;
    }

    //Make sure the page doesn't scroll as well
    d3.event.stopPropagation();
    d3.event.preventDefault();

    gBrush
            .call(brush.extent([topSection, topSection + size]))
            .call(brush.event);

}//scroll

/////////////////////////////////////////////////////////////
///////////////////// Helper functions //////////////////////
/////////////////////////////////////////////////////////////

//Create a gradient
function createGradient(idName, endPerc) {

    var coloursRainbow = ["#EFB605", "#E9A501", "#E48405", "#E34914", "#DE0D2B", "#CF003E", "#B90050", "#A30F65", "#8E297E", "#724097", "#4F54A8", "#296DA4", "#0C8B8C", "#0DA471", "#39B15E", "#7EB852"];

    defs.append("linearGradient")
            .attr("id", idName)
            .attr("gradientUnits", "userSpaceOnUse")
            .attr("x1", "0%").attr("y1", "0%")
            .attr("x2", endPerc).attr("y2", "0%")
            .selectAll("stop")
            .data(coloursRainbow)
            .enter().append("stop")
            .attr("offset", function (d, i) {
                return i / (coloursRainbow.length - 1);
            })
            .attr("stop-color", function (d) {
                return d;
            });
}//createGradient

async function loadData(arr) {
    initdata = arr;
    numConclines = initdata.length + 1;
    removedKeys = new Set();
    data = initdata[0];
    elements = Object.keys(data);
    elements.splice(elements.indexOf('ID'), 1);
    elements.splice(elements.indexOf('Title'), 1);
    var tempdata = elements[0];
    elements[0] = elements[1];
    elements[1] = tempdata;
    document.getElementById("dropdown").value = elements[elements.indexOf("Format")];

    await dataProcessMetafacet(elements[elements.indexOf("Format")]);
    spinMeta.classList.add("d-none");
}

function dataProcessMetafacet(attribute) {
    attrSelected = attribute;
    metasvg.selectAll("*").remove();
    var temp = initdata
    if (attribute === "Organisation") {
        for (const dp in initdata) {
            orgs = initdata[dp]["Organisation"].split(" ")
            if (orgs.length > 1) {
                temp[dp]["Organisation"] = orgs[0]
                for (let i = 1; i < orgs.length; i++) {
                    var tempItem = temp[dp]
                    tempItem["Organisation"] = orgs[i];
                    temp.push(tempItem);
                }
            }
        }
    }

    var nameCount = d3.nest()
            .key(function (d) {
                if (d[attribute].trim() === "") {
                    return "N/A"
                } else {
                    return d[attribute]
                }
            })
            .rollup(function (v) {
                return v.length;
            })
            .entries(temp);

    if (shouldSort)
        nameCount = nameCount.sort(function (a, b) {
            return d3.descending(a.values, b.values);
        });
    nested = d3.nest()
            .key(function (d) {
                return d[attribute];
            })
            .entries(initdata);

    metafdata = nameCount;
    init();

}

function remove(key) {
    toRemoveAtts.add(key)
    var metatext = document.getElementById("metatextbox")
    var ihtml = "";
    for (const item of toRemoveAtts) {
        if (item === "") {
            ihtml += "\'" + "N/A" + "\' ";
        } else {
            ihtml += "\'" + item + "\' ";
        }
    }
    metatext.innerHTML = ihtml;
    nested.map(function (m) {
        if (m.key === key) {
            m.values.map(function (v) {

                if (v.ID === "ignore") {

                    removedKeys.add(v.Filename + v.ID);
                    toberemovedViaMetafacet.add(v.Filename + ".xml");

                } else {
                    removedKeys.add(v.Filename + v.ID);
                    toberemovedViaMetafacet.add(v.Filename + ".xml" + v.ID);
                }
            });
        }
    });

}

function hide() {
    toberemovedViaMetafacet.forEach(element => {
        removedViaMetafacet.add(element);
    });
    let a = Array.from(toRemoveAtts);
    for (const item of a) {
        removeAtts.add(item)
    }
    var metatext1 = document.getElementById("metatextbox1")
    var ihtml = "";
    for (const item of removeAtts) {
        if (item === "") {
            ihtml += "\'" + "N/A" + "\' ";
        } else {
            ihtml += "\'" + item + "\' ";
        }

    }
    metatext1.innerHTML = ihtml;

    dataProcess(currentData, currentKeyword);
    dataProcessMosaic(currentData, currentKeyword);
    buildConcMetadata();
    //console.log(removedViaMetafacet)
    toberemovedViaMetafacet = new Set();
    removedKeys = new Set();
}



function add(key) {
    toRemoveAtts.delete(key)
    var metatext = document.getElementById("metatextbox")
    var ihtml = "";
    for (const item of toRemoveAtts) {
        ihtml += "\'" + item + "\' ";
    }
    metatext.innerHTML = ihtml;
    nested.map(function (m) {
        if (m.key === key) {
            m.values.map(function (v) {
                if (v.ID === "ignore") {
                    removedKeys.delete(v.Filename + v.ID);
                    toberemovedViaMetafacet.delete(v.Filename + ".xml");
                } else {
                    removedKeys.delete(v.Filename + v.ID);
                    toberemovedViaMetafacet.delete(v.Filename + ".xml" + v.ID);
                }
            });
        }
    });
}

function wrap(text, width) {
    text.each(function () {
        var text = d3.select(this),
                words = text.text().replaceAll("_", " ").split(/\s+/).reverse(),
                word,
                line = [],
                lineNumber = 0,
                lineHeight = 1, // ems
                y = text.attr("y"),
                x = text.attr("x"),
                dy = parseFloat(text.attr("dy")),
                tspan = text.text(null).append("tspan").attr("x", x).attr("y", y).attr("dy", dy + "em");
        tspan.on("click", function (d, i) {
            var removed = false;
            var allRemoved = true;
            nested.map(function (m) {
                if (m.key === d.key || (d.key === "N/A" && m.key.trim() === "")) {
                    m.values.map(function (v) {
                        if (removedKeys.has(v.Filename + v.ID)) {
                            removed = true;
                            for (var key in v) {
                                if (toRemoveAtts.has(v[key]))
                                    toRemoveAtts.delete(v[key])
                            }
                        } else {
                            allRemoved = false;
                        }
                    });
                }
                ;
            });
            // var col = (i%2==0) ? "#99bbff": "#ffcc99";
            var colChoice = allRemoved ? "black" : "#FAA0A0";
            var currentColor = removed ? "black" : colChoice;
            d3.select(this).style("fill", currentColor);
            if (d === "N/A") {
                removed ? add("") : remove("");
            } else {
                removed ? add(d) : remove(d);
            }


            dataProcess(currentData, currentKeyword);


        });

        text.attr("font-weight", 500);
        let shortened = false;
        while (word = words.pop()) {
            line.push(word.trim());
            if (shortened === false) {
                tspan.text(line.join(" "));
            }
            if (tspan.node().getComputedTextLength() > main_width / 4 - 38) {
                // line.push()
                tspan.text(line.join(" ").trim() + "…");
                shortened = true;
                // line.pop(word);
                //tspan = text.append("tspan").attr("x", x).attr("y", y).attr("dy", ++lineNumber * lineHeight + dy + "em").text(word);
                break;
            }
        }
        title = text.append("title").text(d => line.join(" ") + " " + words.join(" "))
    });
}
