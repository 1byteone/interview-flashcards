#!/usr/bin/env node
/**
 * 题库生成脚本
 * 从 questions/modules/*.json 读取结构化题目，生成前端可直接使用的 BANK 数组
 * 用法：node scripts/generate-bank.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MODULES_DIR = path.resolve(__dirname, '../questions/modules');
const OUTPUT_FILE = path.resolve(__dirname, '../questions/bank.json');
const SCHEMA_FILE = path.resolve(__dirname, '../questions/schema.json');

const MODULE_ORDER = [
  'core', 'collection', 'concurrency', 'jvm',
  'spring', 'mysql', 'redis', 'mq', 'design', 'algorithm'
];

const DIFFICULTY_ORDER = { easy: 1, medium: 2, hard: 3 };

function loadSchema() {
  return JSON.parse(fs.readFileSync(SCHEMA_FILE, 'utf-8'));
}

function validateQuestion(q, schema) {
  const errors = [];
  
  if (!q.id || !/^[a-z]+-[a-z0-9-]+$/.test(q.id)) {
    errors.push(`Invalid id: ${q.id}`);
  }
  
  if (!['choice', 'code', 'short'].includes(q.type)) {
    errors.push(`Invalid type: ${q.type}`);
  }
  
  if (!MODULE_ORDER.includes(q.module)) {
    errors.push(`Invalid module: ${q.module}`);
  }
  
  if (!['easy', 'medium', 'hard'].includes(q.difficulty)) {
    errors.push(`Invalid difficulty: ${q.difficulty}`);
  }
  
  if (!q.question || q.question.trim().length < 10) {
    errors.push('Question too short');
  }
  
  if (q.type === 'choice') {
    if (!Array.isArray(q.options) || q.options.length < 2) {
      errors.push('Choice question must have options');
    }
    if (typeof q.answer !== 'number' || q.answer < 0 || q.answer >= (q.options?.length || 0)) {
      errors.push(`Invalid answer index: ${q.answer}`);
    }
  } else if (q.type === 'code') {
    if (typeof q.answer !== 'string' || q.answer.trim().length < 20) {
      errors.push('Code question must have reference solution');
    }
    if (!Array.isArray(q.testCases) || q.testCases.length === 0) {
      errors.push('Code question must have testCases');
    }
  } else if (q.type === 'short') {
    if (typeof q.answer !== 'string' || q.answer.trim().length < 10) {
      errors.push('Short question must have answer');
    }
  }
  
  if (!Array.isArray(q.tags) || q.tags.length === 0) {
    errors.push('Must have at least one tag');
  }
  
  return errors;
}

function generateBank() {
  console.log('🔍 Scanning modules directory:', MODULES_DIR);
  
  if (!fs.existsSync(MODULES_DIR)) {
    console.error('❌ Modules directory not found');
    process.exit(1);
  }
  
  const files = fs.readdirSync(MODULES_DIR).filter(f => f.endsWith('.json'));
  console.log(`📁 Found ${files.length} module files`);
  
  const allQuestions = [];
  const stats = { total: 0, byModule: {}, byType: {}, byDifficulty: {} };
  let hasErrors = false;
  
  for (const file of files) {
    const moduleName = file.replace('.json', '');
    const filePath = path.join(MODULES_DIR, file);
    const content = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    
    const questions = Array.isArray(content) ? content : content.questions || [];
    console.log(`  📄 ${file}: ${questions.length} questions`);
    
    for (const q of questions) {
      const errors = validateQuestion(q);
      if (errors.length > 0) {
        console.error(`  ❌ ${q.id}: ${errors.join(', ')}`);
        hasErrors = true;
        continue;
      }
      
      // 添加计算字段
      const enriched = {
        ...q,
        _moduleIndex: MODULE_ORDER.indexOf(q.module),
        _difficultyWeight: DIFFICULTY_ORDER[q.difficulty],
        _createdAt: q._createdAt || new Date().toISOString().split('T')[0]
      };
      
      allQuestions.push(enriched);
      
      // 统计
      stats.total++;
      stats.byModule[q.module] = (stats.byModule[q.module] || 0) + 1;
      stats.byType[q.type] = (stats.byType[q.type] || 0) + 1;
      stats.byDifficulty[q.difficulty] = (stats.byDifficulty[q.difficulty] || 0) + 1;
    }
  }
  
  if (hasErrors) {
    console.error('\n❌ Validation failed, aborting');
    process.exit(1);
  }
  
  // 排序：模块顺序 → 难度 → id
  allQuestions.sort((a, b) => {
    if (a._moduleIndex !== b._moduleIndex) return a._moduleIndex - b._moduleIndex;
    if (a._difficultyWeight !== b._difficultyWeight) return a._difficultyWeight - b._difficultyWeight;
    return a.id.localeCompare(b.id);
  });
  
  // 生成最终 BANK（去除内部字段）
  const BANK = allQuestions.map(({ _moduleIndex, _difficultyWeight, _createdAt, ...q }) => q);
  
  // 写入输出
  const output = {
    version: '2.0.0',
    generatedAt: new Date().toISOString(),
    totalQuestions: BANK.length,
    statistics: stats,
    questions: BANK
  };
  
  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output, null, 2));
  console.log(`\n✅ Generated ${OUTPUT_FILE}`);
  console.log(`   Total: ${stats.total} questions`);
  console.log(`   By Module:`, stats.byModule);
  console.log(`   By Type:`, stats.byType);
  console.log(`   By Difficulty:`, stats.byDifficulty);
  
  return output;
}

// 运行
generateBank();