const express = require("express");
const app = express();
const fs = require("fs/promises");
const path = require("path");
const port = 8000;

app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
const allTaskPath = path.join(__dirname, "tasks");

app.get("/", async (req, res) =>{
    try{
        const taskNames = await fs.readdir(allTaskPath);

        const allTaskData = await Promise.all(
            taskNames.map(async (taskName)=>{

                const taskPath = path.join(allTaskPath, taskName);
                const taskData = JSON.parse(await fs.readFile(taskPath, "utf-8"));
                return taskData;
            })
        );
        res.status(200).render("index.ejs", {tasks: allTaskData, error: req.query.error})

    } 
    catch(err) {
        res.status(500).send(`Error Retrieving Data : ${err}`);
    }
    
})

app.post("/create", async(req, res) =>{
    if(!req.body.title || !req.body.description){
        res.redirect("/?error=missingField")
    }

    else{
        const currTime = new Date();
        const newTask = {
            id : currTime.getTime().toString(),
            taskName : req.body.title,
            taskDescription : req.body.description,
            creationDate : currTime.toLocaleDateString(),
            creationTime : currTime.toLocaleTimeString()
        }
    
        const currPath = path.join(allTaskPath, `${newTask.id}.json`)
        try{
            await fs.writeFile(currPath, JSON.stringify(newTask))
            res.redirect("/");
        }
        catch (err){
            console.log("error occured: " + err);
        }
    }
})

app.get("/show/:taskname", async (req, res)=>{
    const taskPath = path.join(allTaskPath, `${req.params.taskname}.json`)

        try{
            await fs.access(taskPath)
            const taskData = JSON.parse(await fs.readFile(taskPath, "utf-8"))
            res.status(200).render("showMore", {task: taskData})
        }
        catch (err){
            res.status(500).send("error: "+ err)
        }

})

app.get("/wantToEdit/:taskname", async(req, res)=>{
    const taskPath = path.join(allTaskPath, `${req.params.taskname}.json`)

    try{
        await fs.access(taskPath);
        const taskData = JSON.parse(await fs.readFile(taskPath, "utf-8"));
        res.status(200).render("edit", {task: taskData})
    }
    catch(err){
        res.status(500).send("Error: " + err)
    }

})

app.post("/edit/:taskname", async (req, res)=>{
    if(!req.body.title || !req.body.description){
        res.redirect(`/wantToEdit/${req.params.taskname}?error=missingField`)
    }
    else{
        const taskPath = path.join(allTaskPath, `${req.params.taskname}.json`)
    
        try{
            await fs.access(taskPath);
            const taskData = JSON.parse(await fs.readFile(taskPath, "utf-8"))
            taskData.taskName = req.body.title;
            taskData.taskDescription = req.body.description;
    
            await fs.writeFile(taskPath, JSON.stringify(taskData))
            res.status(200).redirect("/")
        }
        catch(err){
            res.status(500).send("Error: "+ err)
        }
    }
})

app.delete("/delete/:taskname", async(req, res)=>{
    const taskPath = path.join(allTaskPath, `${req.params.taskname}.json`)
    console.log(taskPath)
    try{
        await fs.access(taskPath);
        await fs.unlink(taskPath);
        res.status(200).json({message: "Successfully deleted a task"});
    }
    catch(err){
        res.status(500).json({error: `Error deleting file: ${err.message}`})
    }
})


app.listen(port, ()=> {
    console.log("Server Running..." + new Date().toLocaleTimeString());
})