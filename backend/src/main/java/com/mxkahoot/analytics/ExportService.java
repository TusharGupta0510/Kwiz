package com.mxkahoot.analytics;

import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

@Service
public class ExportService {

    public byte[] exportGameResultToExcel(GameResult result) throws IOException {
        try (var workbook = new XSSFWorkbook()) {
            Sheet sheet = workbook.createSheet("Results");

            CellStyle headerStyle = workbook.createCellStyle();
            Font font = workbook.createFont();
            font.setBold(true);
            headerStyle.setFont(font);

            Row header = sheet.createRow(0);
            String[] columns = {"Rank", "Nickname", "Player ID", "Total Score", "Questions Answered"};
            for (int i = 0; i < columns.length; i++) {
                Cell cell = header.createCell(i);
                cell.setCellValue(columns[i]);
                cell.setCellStyle(headerStyle);
            }

            List<PlayerResult> players = result.getPlayerResults();
            for (int i = 0; i < players.size(); i++) {
                PlayerResult p = players.get(i);
                Row row = sheet.createRow(i + 1);
                row.createCell(0).setCellValue(p.getRank());
                row.createCell(1).setCellValue(p.getNickname());
                row.createCell(2).setCellValue(p.getPlayerId());
                row.createCell(3).setCellValue(p.getTotalScore());
                row.createCell(4).setCellValue(p.getQuestionsAnswered());
            }

            for (int i = 0; i < columns.length; i++) sheet.autoSizeColumn(i);

            var out = new ByteArrayOutputStream();
            workbook.write(out);
            return out.toByteArray();
        }
    }
}
