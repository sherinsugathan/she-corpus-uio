//  widgetconfig --  Configuration for w2ui widgets
// Author:  ssheehan, plolasluz 
// Version $Id: $
// widget configuration

let config = {
    grid: {
        name: 'grid',
        recordHeight : 20,
        show: {
            footer: false,
            toolbar: false
        },
        columns: [
            { field: 'tablefname', text: 'Filename', size: '120px', sortable: false, resizable: true  },
            { field: 'tableLeftCtx', text: 'Left context', size: '900px', sortable: false, resizable: true,  attr: 'align=right' },
            { field: 'tablekeyword', text: 'Keyword', size: '85px', sortable: false, resizable: true, attr: 'align=center'  },
            { field: 'tableRightCtx', text: 'Right Context', size: '800px', sortable: false, resizable: true, attr: 'align=left', editable: { type: 'text' }  }
        ]
    }
}

let flistConfig = {
    grid: {
        name: 'grid1',
        recordHeight : 20,
        show: {
            footer: true,
            toolbar: true,
            lineNumbers: true
        },
        toolbar: {
            items: [
                { type: 'spacer' },
                { type: 'button', id: 'dlfl', text: 'Download', img: 'icon-save' }
            ],
            onClick: function (target, data) {
                if (target == "dlfl") {
                    var element = document.createElement('a');
                    var filename = "frequencyList.csv";
                    var dldata = fdata.replaceAll('<sep/>', ",");
                    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(dldata));
                    element.setAttribute('download', filename);
                    element.style.display = 'none';
                    document.body.appendChild(element);
                    element.click();
                    document.body.removeChild(element);
                }
            }
        },
        columns: [
            { field: 'rank', text: 'Rank', sortable: true, resizable: true },
            { field: 'type', text: 'Type', sortable: true,  attr: 'align=left', editable: { type: 'text' } },
            { field: 'count', text: 'Count', sortable: true, resizable: true, attr: 'align=left' }
        ]
    }
}


// initialization
let grid = new w2grid(config.grid)
let grid1 = new w2grid(flistConfig.grid)

const position = {x: 0, y: 0}

interact('.panel-resizable-horz')
             .resizable({
               edges: { top: false, left: true, bottom: true, right: true },
               listeners: {
                 move: function (event) {
                   let { x, y } = event.target.dataset

                   x = (parseFloat(x) || 0) + event.deltaRect.left
                   y = (parseFloat(y) || 0) + event.deltaRect.top

                   Object.assign(event.target.style, {
                     width: `${event.rect.width}px`,
                     height: `${event.rect.height}px`,
                     transform: `translate(${x}px, ${y}px)`
                   })

                   Object.assign(event.target.dataset, { x, y })
                 }
               }
             })


interact('.panel-resizable-horz1')
             .resizable({
               edges: { top: false, left: true, bottom: false, right: true },
               listeners: {
                 move: function (event) {
                   let { x, y } = event.target.dataset

                   x = (parseFloat(x) || 0) + event.deltaRect.left
                   y = (parseFloat(y) || 0) + event.deltaRect.top

                   Object.assign(event.target.style, {
                     width: `${event.rect.width}px`,
                     height: `${event.rect.height}px`,
                     transform: `translate(${x}px, ${y}px)`
                   })

                   Object.assign(event.target.dataset, { x, y })
                 }
               }
             })



 $( document ).ready(function() {
     $(".panel-resizable-horz").resizable({
         handles: " e, s, w, se, sw"
     });
     $(".panel-resizable-horz1").resizable({
         handles: " e, w"
     });
     submitKeyword("keyword")
           // localStorage.clear()
 updateSubcorpDropdown("Select a subcorpus")
 });

function updateSubcorpDropdown(droplabel) {
    //   var buttonLoad = document.createElement('button');
    //   var liLoad = document.createElement("li");
    //   buttonLoad
    //   buttonLoad.innerText = droplabel
    //   buttonLoad.classList.add("dropdown-item")
    //   // buttonLoad.onclick = function() {
    //   //  loadSubcorpus()
    //   // }
    // liLoad.appendChild(buttonLoad)
    var dropper = document.getElementById("subcorporaDropdown")
    dropper.innerHTML = droplabel;
    var ddsubcorpra = document.getElementById("subcorporaDropdownUL")
      ddsubcorpra.innerHTML = ""


      for ( var i = 0, len = localStorage.length; i < len; ++i ) {
          var button = document.createElement('button');

          var li = document.createElement("li");
          if (localStorage.key(i).split("_")[0] === "MODNLP") {
              var button1 = document.createElement('button');
              button1.classList.add("btn-close")
              var li = document.createElement("li");
              li.classList.add("dropdown-item")
              let name = localStorage.key(i)
              button1.setAttribute("data-myid",name);
              name = localStorage.key(i).replace("MODNLP_", "")

              button.innerHTML = name;
              let querystr = localStorage.getItem(localStorage.key(i)) + ""
              querystr = querystr.replaceAll("%27", "\"").replaceAll("%20", " ").replaceAll("%2E", ".").replaceAll("%5F", "_");
              button.onclick = function () {
                  subcorpenabled = true;
                  var subcorpQueryBox = document.getElementById("supcorptextbox")
                  subcorpQueryBox.innerText = querystr;
                  subcorpQueryBox.innerHTML = querystr;
                  var dropper = document.getElementById("subcorporaDropdown")
                  dropper.innerHTML = name;
                  var li = document.createElement("li");
                  submitKeyword("keyword")

                  corpusStatsModel()

              }
              button1.onclick = function (d) {
                  localStorage.removeItem(d.target.dataset.myid)
                  updateSubcorpDropdown("None")
                  var subcorpQueryBox = document.getElementById("supcorptextbox")
                  subcorpQueryBox.innerText = "";
                  subcorpQueryBox.innerHTML = "";
                  dropper.innerHTML = "None";

                  submitKeyword("keyword")
                  corpusStatsModel()
              }

              li.appendChild(button)
                li.appendChild(button1)

              ddsubcorpra.appendChild(li);
          }
      }
          var button = document.createElement('button');
          var button1 = document.createElement('button');
          button1.classList.add("btn-close")
          var li = document.createElement("li");
          li.classList.add("dropdown-item")
          let name = "Load saved corpus"
            button.innerHTML = name;
            // button.classList.add("dropdown-item")
            button.onclick = function() {
                subcorpenabled = true;
                var subcorpQueryBox =document.getElementById("supcorptextbox")
                subcorpQueryBox.innerHTML = "";
                subcorpQueryBox.innerText = "";
                // updateSubcorpDropdown(droplabel.replaceAll("MODNLP"," "))
                updateSubcorpDropdown(name.replaceAll("MODNLP_",""))
                loadSubcorpus()
              }
          li.appendChild(button)

    var button1 = document.createElement('button');
    var li1 = document.createElement("li");
          let name1 = "Clear Selection"
            button1.innerHTML = name1;
            button1.classList.add("dropdown-item")
            button1.onclick = function() {
                subcorpenabled = true;
                var subcorpQueryBox = document.getElementById("supcorptextbox")
                subcorpQueryBox.innerHTML = "";
                subcorpQueryBox.innerText = "";
                dropper.innerHTML = "None";
                submitKeyword("keyword")
              }
    li1.appendChild(button1)
     ddsubcorpra.appendChild(li);
    ddsubcorpra.appendChild(li1);

}
 var slider = $("#slider-range").slider({
     range: true,
     min: 0,
     max: 100,
     step: 1,
     values: [5, 100],
     slide: function (event, ui) {
         $("#amount").val("Tiles with frequency above " + nonlinear(ui.values[0]) + " and below "+ nonlinear(ui.values[1])+"  will be displayed." );
     },
     change: function(event, ui) {
         redrawMosaic()
     }
 });

$("#amount").val("Tiles with frequency above " + nonlinear($("#slider-range").slider("values", 0)) +
                              " and below "+ + nonlinear($("#slider-range").slider("values", 1))+"  will be displayed ");

 function nonlinear(val) {
     var toPresent = 0;
     if (val <= 50) {
         toPresent = (val / 10) ;
     } else if (val <= 92) {
         toPresent = (val-46)/2;
     } else {
         toPresent = (val -90)*10 ;
     };
     return String(toPresent)
 }
