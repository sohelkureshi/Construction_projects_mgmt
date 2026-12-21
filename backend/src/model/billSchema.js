const mongoose = require('mongoose')
const {Schema} = mongoose
// const user = require('../model/userSchema')

const billSchema = new Schema({
    "bill_id": {type:Number},
    "running_bill_number": {type:Number},
    "is_final_bill": {type:Boolean,default:false},
    "date": {type:Date},
    "Bill_Name" : {type:String},
    "status": {type:Boolean,default:false},

    "items": [
        {
            "item_id": {type:Number,required:true},
            "name": {type:String,required:true},
            "quantity": {type:Number,required:true},
            "units" : {type:String,required:true},
            "rate": {type:Number,required:true},
            "amount": {type:Number,required:true}
        }
    ],
    "previous_amount" : Number,
    "subtotal": {type:Number,default:0},
    "gst_amount": {type:Number,default:0},
    "retention_amount": {type:Number,default:0},
    "tds_amount": {type:Number,default:0},
    "total_amount": {type:Number,required:true},
    "net_payable": {type:Number,default:0},
    "amount_paid": {type:Number,default:0},
    "balance_due": {type:Number,default:0},
    "created_by" : [
       { 
        "name" : {type:String},
        "role" : {type:String}
       }
    ]
},
{
    collection:"bill"
}
);

module.exports = mongoose.model('Bill',billSchema)