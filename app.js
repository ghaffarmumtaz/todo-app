const { createClient } = supabase;

const SUPABASE_URL = 'https://kiybfeqaqlpyocslmpfd.supabase.co'
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtpeWJmZXFhcWxweW9jc2xtcGZkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEwMjU5NTEsImV4cCI6MjA4NjYwMTk1MX0.dEgPlUeMwm4nMw5km6t4mEs0qxlOF_rtREWfCBYZNQ0'
const supabaseClient = createClient(SUPABASE_URL, ANON_KEY);


const list = document.getElementById("todoList");
const input = document.getElementById("todoInput");
const addBtn = document.getElementById("addBtn");


// 🔥 LOAD TASKS WHEN PAGE OPENS
window.addEventListener("DOMContentLoaded", loadTasks);

async function loadTasks(){

    list.innerHTML = "";

    const { data, error } = await supabaseClient
        .from("todo")
        .select("*")
        .order("id",{ascending:false});

    if(error){
        console.log(error);
        return;
    }

    data.forEach(createTodoElement);
}



//  CREATE TODO ELEMENT
function createTodoElement(todo){

    const li = document.createElement("li");

   li.innerHTML = `

    <div class="left">
        <input 
            type="checkbox"
            class="check"
            data-id="${todo.id}"
            ${todo.iscompleted ? "checked" : ""}
        >

        <span class="${todo.iscompleted ? "done" : ""}">
            ${todo.data}
        </span>
    </div>

    <div class="actions">
        <button class="edit" data-id="${todo.id}">Edit</button>
        <button class="delete" data-id="${todo.id}">Delete</button>
    </div>
`;


    list.appendChild(li);
}



//  ADD TODO
addBtn.addEventListener("click", addTodo);

async function addTodo(){

    if(input.value.trim() === ""){
        alert("Enter a task");
        return;
    }

    const { data, error } = await supabaseClient
        .from("todo")
        .insert({
            data: input.value,
            iscompleted:false
        })
        .select();

    if(error){
        console.log(error);
        return;
    }

    createTodoElement(data[0]);

    input.value="";
}



// EVENT DELEGATION (VERY POWERFUL)
list.addEventListener("click", async (e)=>{

    const id = e.target.dataset.id;
//    alert('Are you delete this record?');
    // DELETE
    if(e.target.classList.contains("delete")){

        await supabaseClient
            .from("todo")
            .delete()
            .eq("id", id);

        e.target.closest("li").remove();
    }


    // EDIT
    if(e.target.classList.contains("edit")){

        const span = e.target.closest("li").querySelector("span");

        const newText = prompt("Update task:", span.innerText);

        if(!newText) return;

        const {error} = await supabaseClient
            .from("todo")
            .update({ data:newText })
            .eq("id", id);

        if(!error){
            span.innerText = newText;
        }
    }

});



//  CHECKBOX EVENT (true ↔ false DB sync)
list.addEventListener("change", async (e)=>{

    if(!e.target.classList.contains("check")) return;

    const checkbox = e.target;
    const id = checkbox.dataset.id;
    const span = checkbox.nextElementSibling;

    span.classList.toggle("done");

    await supabaseClient
        .from("todo")
        .update({ iscompleted: checkbox.checked })
        .eq("id", id);
});
