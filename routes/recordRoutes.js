const express = require("express");
const router = express.Router();
const controller = require("../controllers/recordController");
const { protect, authorize } = require("../middleware/authMiddleware");
const { validate, recordSchema, updateRecordSchema } = require("../utils/validate");

router.use(protect);

router.post("/", authorize("analyst"), validate(recordSchema), controller.createRecord);
router.get("/", authorize("viewer"), controller.getRecords);
router.get("/:id", authorize("viewer"), controller.getRecord);
router.put("/:id", authorize("admin"), validate(updateRecordSchema), controller.updateRecord);
router.delete("/:id", authorize("admin"), controller.deleteRecord);

module.exports = router;
