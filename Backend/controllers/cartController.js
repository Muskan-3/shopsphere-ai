import Cart from "../models/Cart.js";

// Add item to cart
export const addToCart = async(req, res)=>{
    try{
        const {userId, productId} = req.body;

        let cart = await Cart.findOne({userId});

        if(!cart){
            cart = new Cart({ userId, items: [
                {productId, quantity: 1}
            ]})
        }
        else{
        }

    }catch(error){
        res.status(500).json({message: 'Server Error', error});
    }
}