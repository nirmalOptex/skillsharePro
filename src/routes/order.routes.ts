import { Router } from "express";
import { checkout, getAllOrders, getMyOrders ,cancelOrder} from "../controller/order.controller";
import { authGuard } from "../middleware/auth.middleware";


const router = Router();

router.post("/checkout", authGuard, checkout);  
router.get("/my",authGuard,getMyOrders);
router.get("/",authGuard,getAllOrders)
router.patch("/cancel/:orderId", authGuard, cancelOrder);


export default router;
