import express from "express";
import bcrypt from "bcrypt";
import User from "../modules/user.js" //traigo el modelo user que es como estaran estructurados los datos=> como se guardaran los datos es scheme

// una ruta en express define => que pasa cuando alguien accede a cierta direccion ENDPOINT
// example => si voy a /users podria devolverme la lista de usuarios (si uso el GET)
// sí uso el POST => a /users puede crear un nuevo usuario


// creo un enrutador de express esto es => basicamente para el menu de usuarios 
const router = express.Router();

// defino cuantas vueltas de encryptacion usará bycrypt
const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS) || 10;


// ************ esta seta una ruta POST => para crear un nuevo usuario

// si alguien lega a esta truta usando post entra aqui 
router.post("/", async (req, res)=>{
    try{
        const {nombre, email, password, edad} = req.body; //esto es lo que enviaremos en  el body de la peticion
        
        // valido los datos obligatorios
        if(!nombre || !email || !password ){
            return res.status(400).json({error : "nombre , email y password son requeridos"});
        }
        //    verificar si ya existe un user 
        const existente = await User.findOne({email});
        
        if(existente){
            return res.status(409).json({error: "El email ya esta registrado"});
        }

        // encripto la constraseña
        const hashed = await bcrypt.hash(password,SALT_ROUNDS); //aqui le paso la pass y le indico el numero de salto o vueltas de encriptacion
        
        // creo el nuevo user con la pass encriptada
        const nuevoUser = new User({nombre, email, password:hashed, edad});
        await nuevoUser.save();//

        // devolvemos una respuesta => sin incluir la pass
        res.status(201).json({message: "Usuario creado correctamente"});
    }catch(err){
        console.error("Error en POST /users", err);
        res.status(500).json({erro: "Error del servidor"});
    }



    
});

//  ******RUTA PARA EL GET => obtener todos los users

router.get("/", async(req,res)=>{
    try{
        const users = await User.find().select("-password");// No devolvemos las contraseña
        res.json(users);
    }catch(err){
        console.error("Erro en el GET /users", err);
        res.status(500).json({error: "Error del servidor"});
    }
});

export default router;