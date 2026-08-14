import connectionPool from "../../db";

export default async function handler(req,res){
    try{
        const result = await connectionPool.query("select * from listings");
        res.status(200).json(result.rows);
    }catch(error){
        console.error('Error executing query', error);
        res.status(500).json({error: 'Internal Server Error'})
    }
}
